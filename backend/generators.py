import numpy as np


def generate_points(n: int, distribution: str, seed: int | None = None):
    rng = np.random.default_rng(seed)
    if distribution == "random":
        points = rng.uniform(-10, 10, (n, 3))
    elif distribution == "cluster":
        cluster_count = max(2, min(6, n // 5))
        centers = rng.uniform(-9, 9, (cluster_count, 3))
        points = centers[rng.integers(0, cluster_count, n)] + rng.normal(0, 1.2, (n, 3))
    else:
        direction = rng.normal(size=3)
        direction /= np.linalg.norm(direction)
        points = rng.uniform(-1, 1, (n, 1)) * direction * 12 + rng.normal(0, 0.6, (n, 3))
    return np.round(points, 3).tolist()
