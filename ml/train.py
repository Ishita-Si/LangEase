"""Train the letter model on asl-now-fingerspelling and score it once on separate photos."""
import glob, json, os, sys, time
t0 = time.time()
import numpy as np, torch
from torch import nn
from features import LETTERS, features

rng = np.random.default_rng(0); torch.manual_seed(0); torch.set_num_threads(4)
if not os.path.exists("data/train.npz"):  # thousands of small files are slow to open
    X, y = [], []
    for i, l in enumerate(LETTERS):
        for f in sorted(glob.glob(f"data/train_src/{l}/*.json")):
            d = json.load(open(f))
            if len(d) == 21:
                X.append([[p["x"], p["y"], p["z"]] for p in d]); y.append(i)
    np.savez("data/train.npz", x=np.array(X), y=np.array(y))
_d = np.load("data/train.npz"); X, y = _d["x"], _d["y"]
print("loaded", X.shape, round(time.time() - t0, 1), "s")
# The files do not say which hand was used. Mirrored copies below cover both hands.
order = rng.permutation(len(y)); nv = len(y) // 6
va, tr = order[:nv], order[nv:]

def augment(x):
    n = len(x); x = x - x[:, :1]
    # Points are stored as fractions of an unknown frame shape, so vary the width.
    x = x * np.stack([rng.uniform(1.0, 1.8, n), np.ones(n), np.ones(n)], 1)[:, None]
    x[:, :, 0] *= rng.choice([-1, 1], n)[:, None]
    a = rng.normal(0, np.radians(10), n); c, s = np.cos(a), np.sin(a)
    x = np.stack([x[..., 0] * c[:, None] - x[..., 1] * s[:, None], x[..., 0] * s[:, None] + x[..., 1] * c[:, None], x[..., 2]], -1)
    size = np.linalg.norm(x[..., :2], axis=-1).max(-1)[:, None, None]
    return x + rng.normal(0, 0.012, x.shape) * size

T = lambda a: torch.tensor(a, dtype=torch.float32)
net = nn.Sequential(nn.Linear(252, 128), nn.ReLU(), nn.Dropout(0.3), nn.Linear(128, 64), nn.ReLU(), nn.Dropout(0.2), nn.Linear(64, len(LETTERS)))
E = 70; opt = torch.optim.AdamW(net.parameters(), 4e-3, weight_decay=2e-2); sch = torch.optim.lr_scheduler.CosineAnnealingLR(opt, E)
lossf = nn.CrossEntropyLoss(label_smoothing=0.05); Y = torch.tensor(y)
for e in range(E):
    net.train(); p = rng.permutation(np.concatenate([tr] * 2)); xb = T(features(augment(X[p]))); yb = Y[p]
    for i in range(0, len(p), 128):
        opt.zero_grad(); lossf(net(xb[i:i + 128]), yb[i:i + 128]).backward(); opt.step()
    sch.step()

print("trained", round(time.time() - t0, 1), "s")
def probs(x):
    net.eval()
    with torch.no_grad(): return net(T(features(x))).softmax(-1).numpy()

def wilson(k, n, z=1.96):
    p = k / n; d = 1 + z * z / n; m = p + z * z / 2 / n; h = z * np.sqrt(p * (1 - p) / n + z * z / 4 / n / n)
    return [round((m - h) / d, 3), round((m + h) / d, 3)]

val = X[va] * [1.33, 1, 1.33]
print("same-dataset check:", round((probs(val).argmax(1) == y[va]).mean(), 3))
t = np.load("data/test.npz"); ok = ~np.isnan(t["x"][:, 0, 0]); P = probs(t["x"][ok]); yt = t["y"][ok]
# Half of the photos guided the design (feature choice). The score comes from the other half.
final = np.random.default_rng(7).permutation(len(yt)) >= len(yt) // 2; tuning = ~final
dev_acc = round(float((P[tuning].argmax(1) == yt[tuning]).mean()), 3); P, yt = P[final], yt[final]
hit = P.argmax(1) == yt; conf = P.max(1)
k, n = int(hit.sum()), len(yt)
out = {"train_samples": len(tr), "test_photos": int(len(ok)), "hand_found": int(ok.sum()),
       "same_dataset_accuracy": round(float((probs(val).argmax(1) == y[va]).mean()), 3),
       "separate_dataset_accuracy": round(k / n, 3), "ci95": wilson(k, n), "tuning_half_accuracy": dev_acc, "scored_photos": n,
       "at_confidence_0.7": {"answered": round(float((conf >= .7).mean()), 3), "accuracy": round(float(hit[conf >= .7].mean()), 3)},
       "per_letter": {l: round(float(hit[yt == i].mean()), 2) for i, l in enumerate(LETTERS)},
       "common_mistakes": sorted([[f"{LETTERS[a]} read as {LETTERS[b]}", int(((yt == a) & (P.argmax(1) == b)).sum())] for a in range(24) for b in range(24) if a != b], key=lambda r: -r[1])[:10]}
print(json.dumps(out, indent=1))
if "--save" in sys.argv:
    os.makedirs("../src/model", exist_ok=True)
    L = [m for m in net if isinstance(m, nn.Linear)]
    r = lambda a: np.round(a.detach().numpy().astype(float), 4).tolist()
    json.dump({"letters": LETTERS, "layers": [{"w": r(m.weight), "b": r(m.bias)} for m in L]}, open("../src/model/letters.json", "w"))
    json.dump(out, open("results.json", "w"), indent=1)
    # Fixed cases so the website code can be checked against this script.
    pick = np.flatnonzero(ok)[::40]
    json.dump([{"points": np.round(t["x"][i], 3).tolist(), "letter": LETTERS[int(probs(np.round(t["x"][i:i+1], 3)).argmax())]} for i in pick], open("../test/model-cases.json", "w"))
