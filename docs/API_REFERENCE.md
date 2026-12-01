# TrityaLok — REST & WebSocket API Reference

**Live Production Backend (Zoho Catalyst AppSail):** `https://trityalok.development.catalystappsail.in`  
**Local Development Backend:** `http://localhost:8000`

---

## 1. System Health
- `GET /api/health` — Service status, loaded venues/nodes/POIs count, and active cloud reconstruction capabilities (`kiri`, `makesplat`).

## 2. Spaces, Floors & POIs
- `GET /api/buildings` — List all reconstructed & calibrated 3D spaces.
- `GET /api/buildings/{building_id}` — Fetch full building JSON (floors, rooms, POIs, navmesh nodes/edges, obstacles).
- `GET /api/pois?building_id=...` — List POIs for active space.
- `POST /api/pois` — Dynamically pin a new custom POI and auto-link an access node into the A\* walkable graph.

## 3. Obstacle-Aware A\* Navigation & Obstacles
- `POST /api/navigation/route` — Compute shortest obstacle-free path (`start_node_id`, `destination_poi_id` or `destination_node_id`, `accessible_only`, `avoid_stairs`).
- `POST /api/obstacles/toggle/{obstacle_id}` — Toggle any obstacle (`active = true/false`) to verify live A\* detour computation.

## 4. Spatial AI Query
- `POST /api/ai/query` — Deterministic POI-grounded Q&A (`query`, `current_node_id`, `current_floor_id`) returning matching POIs and suggested A\* routes.

## 5. Cloud 3D Reconstruction Pipeline
- `POST /api/reconstruction/upload` — Multipart video upload (`video`, `title`, `provider`: `kiri` | `makesplat` | `local`).
- `GET /api/reconstruction/jobs` / `GET /api/reconstruction/jobs/{job_id}/status` — Poll reconstruction progress and fetch `/api/models/{filename}` output.
- `WS /api/reconstruction/ws/{job_id}` — WebSocket reconstruction pipeline progress feed.
