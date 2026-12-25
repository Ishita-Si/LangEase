"""Hand points -> model input. src/lib/features.ts must do exactly the same."""
import numpy as np

LETTERS = "ABCDEFGHIKLMNOPQRSTUVWXY"  # J and Z are movements
_I, _J = np.triu_indices(21, 1)


def features(pts):
    """pts: (n, 21, 2+) with x and y in the same unit (pixels, not 0..1 of width and height)."""
    p = pts[..., :2] - pts[:, :1, :2]
    reach = np.maximum(np.linalg.norm(p, axis=-1).max(-1), 1e-6)[:, None, None]
    palm = np.maximum(np.linalg.norm(p[:, 9], axis=-1), 1e-6)[:, None]
    # Distances between every pair of points show crossed or touching fingers.
    gaps = np.linalg.norm(p[:, _I] - p[:, _J], axis=-1) / palm / 2
    return np.concatenate([(p / reach).reshape(len(p), 42), gaps], 1)
