from typing import Literal

from pydantic import BaseModel, Field

MAX_POINTS = 1000


class GenerateReq(BaseModel):
    n: int = Field(30, ge=2, le=MAX_POINTS)
    distribution: Literal["random", "cluster", "elongated"] = "random"
    seed: int | None = None


class PointsReq(BaseModel):
    points: list[list[float]]
