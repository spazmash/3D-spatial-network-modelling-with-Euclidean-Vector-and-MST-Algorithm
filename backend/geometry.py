import numpy as np
from fastapi import HTTPException

from models import MAX_POINTS


def to_array(points: list[list[float]]) -> np.ndarray:
    if not 2 <= len(points) <= MAX_POINTS:
        raise HTTPException(400, f"Jumlah titik harus 2 sampai {MAX_POINTS}.")
    if any(len(point) != 3 for point in points):
        raise HTTPException(400, "Setiap titik harus punya tepat 3 koordinat (x, y, z).")
    return np.array(points, dtype=float)


def distance_matrix(points: np.ndarray) -> np.ndarray:
    diff = points[:, None, :] - points[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=-1))
