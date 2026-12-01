# TrityaLok — System Architecture & Technical Specifications

**Techfest, IIT Bombay — Namma Space 2026 (Round 2)**

---

## 1. High-Level Architecture

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT LAYER (Browser)                            |
|                                                                                   |
|  +--------------------+  +----------------------+  +---------------------------+  |
|  | React 19 + Vite    |  | Three.js / R3F       |  | Zustand Global State      |  |
|  | Tailwind CSS       |  | @mkkellogg/3DGS      |  | - Multi-Space Switcher    |  |
|  | Live 2D Minimap    |  | 1:1 CAD + Overlay    |  | - A* Route & Turn-by-Turn |  |
|  | 3D Metric Tape     |  | VR Walk + Cutaway    |  | - Dynamic Obstacle State  |  |
+------------------------------------------┬----------------------------------------+
                                           │ HTTP REST (CORS) / Offline Client Fallback
                                           ▼
+-----------------------------------------------------------------------------------+
|                        BACKEND LAYER (FastAPI on Catalyst AppSail)                |
|                                                                                   |
|  +------------------------+  +------------------------+  +---------------------+  |
|  | REST Spatial API       |  | A* Pathfinding Service |  | AI Spatial Engine   |  |
|  | - /api/buildings       |  | - 3D Euclidean A*      |  | - POI Tag Grounding |  |
|  | - /api/pois (GET/POST) |  | - Obstacle Detours     |  | - Direct Route Link |  |
|  | - /api/navigation/route|  | - Accessibility Filter |  | - Web Speech Output |  |
|  +------------------------+  +------------------------+  +---------------------+  |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | Cloud 3D Reconstruction Orchestrator (KIRI Engine 3DGS + MakeSplat API)     |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Coordinate System & Reconstruction Cleanup

- **Cartesian Frame:** Right-handed **Y-Up** (`+Y` vertical ceiling height, floor calibrated at `Y = 0.0m`, `(X, Z)` horizontal floorplan plane).
- **GLB Optimization:** Reconstructed meshes are cleaned via connected-component shard removal, metric floor leveling (`Y = 0`), vertex normal recalculation, and 2K/1K sRGB JPEG texture packing so browser WebGL memory stays under VRAM safe limits (`< 10 MB` GLB).

---

## 3. Obstacle-Aware A* Pathfinding

- **Heuristic:** 3D Euclidean distance `sqrt(dx^2 + dy^2 + dz^2)`.
- **Edge Constraints:** Dynamic obstacle toggling blocks affected walkway edges (`edge_id` matching active `obstacle`) and automatically computes the shortest obstacle-free alternative route across floors/corridors.
