import numpy as np
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from algorithms import run
from generators import generate_points
from geometry import distance_matrix, to_array
from models import GenerateReq, PointsReq

app = FastAPI(title="MST 3D")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.post("/api/generate")
def generate(req: GenerateReq):
    return {"points": generate_points(req.n, req.distribution, req.seed)}


@app.post("/api/distances")
def distances(req: PointsReq):
    matrix = distance_matrix(to_array(req.points))
    n = len(matrix)
    upper = matrix[np.triu_indices(n, 1)]
    return {
        "n": n,
        "pairs": len(upper),
        "min": round(float(upper.min()), 4),
        "max": round(float(upper.max()), 4),
        "mean": round(float(upper.mean()), 4),
        "matrix": np.round(matrix, 3).tolist() if n <= 30 else None,
    }


@app.post("/api/mst/{algorithm}")
def mst(algorithm: Literal["prim", "kruskal"], req: PointsReq):
    return run(algorithm, req.points)
