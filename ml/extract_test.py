"""Find hand points in the test photos. Photos with no hand found are kept as misses."""
import io, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
import mediapipe as mp, numpy as np
from PIL import Image
from features import LETTERS

z = zipfile.ZipFile("data/test_src/asl_letters.zip")
names = [n for n in z.namelist() if n.endswith(".jpg") and n.split("/")[-2] in LETTERS]
V = mp.tasks.vision
opts = V.HandLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_buffer=open("data/hand_landmarker.task", "rb").read()), num_hands=1)
imgs = [(n, z.read(n)) for n in names]

def work(part):
    out = []
    with V.HandLandmarker.create_from_options(opts) as d:
        for n, raw in part:
            im = np.array(Image.open(io.BytesIO(raw)).convert("RGB")); h, w = im.shape[:2]
            r = d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=im))
            left = bool(r.handedness) and r.handedness[0][0].category_name == "Left"
            pts = [[p.x * w, p.y * h, p.z * w] for p in r.hand_landmarks[0]] if r.hand_landmarks else [[np.nan] * 3] * 21
            out.append((n, left, pts))
    return out

with ThreadPoolExecutor(4) as ex:
    rows = [r for part in ex.map(work, [imgs[i::4] for i in range(4)]) for r in part]
np.savez("data/test.npz", x=np.array([r[2] for r in rows]), left=np.array([r[1] for r in rows]),
         y=np.array([LETTERS.index(r[0].split("/")[-2]) for r in rows]), name=np.array([r[0] for r in rows]))
print(len(rows), "photos; no hand found in", sum(np.isnan(r[2][0][0]) for r in rows))
