import time

import numpy as np

from geometry import distance_matrix, to_array


def prim(distances: np.ndarray):
    """Prim O(V^2): cocok untuk graf lengkap."""
    n = len(distances)
    in_tree = np.zeros(n, dtype=bool)
    in_tree[0] = True
    key = distances[0].copy()
    parent = np.zeros(n, dtype=int)
    edges = []
    for _ in range(n - 1):
        vertex = int(np.where(in_tree, np.inf, key).argmin())
        edges.append((int(parent[vertex]), vertex, float(key[vertex])))
        in_tree[vertex] = True
        better = (~in_tree) & (distances[vertex] < key)
        key[better] = distances[vertex][better]
        parent[better] = vertex
    return edges, n * (n - 1) // 2


def kruskal(distances: np.ndarray):
    """Kruskal: urutkan sisi, lalu tambahkan yang tidak membentuk siklus."""
    n = len(distances)
    ui, vi = np.triu_indices(n, 1)
    order = np.argsort(distances[ui, vi], kind="stable")
    root = list(range(n))

    def find(vertex):
        while root[vertex] != vertex:
            root[vertex] = root[root[vertex]]
            vertex = root[vertex]
        return vertex

    edges, examined = [], 0
    for index in order:
        examined += 1
        a, b = int(ui[index]), int(vi[index])
        root_a, root_b = find(a), find(b)
        if root_a != root_b:
            root[root_a] = root_b
            edges.append((a, b, float(distances[a, b])))
            if len(edges) == n - 1:
                break
    return edges, examined


def run(algorithm: str, points: list[list[float]]):
    distances = distance_matrix(to_array(points))
    start = time.perf_counter()
    edges, examined = (prim if algorithm == "prim" else kruskal)(distances)
    elapsed_ms = (time.perf_counter() - start) * 1000
    return {
        "algorithm": algorithm,
        "edges": [{"source": a, "target": b, "weight": round(weight, 4)} for a, b, weight in edges],
        "total_weight": round(sum(weight for _, _, weight in edges), 4),
        "edges_examined": examined,
        "time_ms": round(elapsed_ms, 3),
    }
