# MST 3D (Prim & Kruskal)

## Backend (Python 3.10+)
```
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Frontend (Node 18+)
```
cd frontend
npm install
npm run dev        # http://localhost:5173 (request /api diteruskan ke port 8000)
```

## Format file .txt
Satu titik per baris: `x y z` (spasi, koma, atau titik koma). Baris berawalan `#` diabaikan.

## Endpoint
- POST /api/generate   {n, distribution: random|cluster|elongated, seed?}
- POST /api/distances  {points}
- POST /api/mst/prim | /api/mst/kruskal  {points}
