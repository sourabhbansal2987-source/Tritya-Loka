# TrityaLok: AI-Powered 3D Indoor Digital Twin & Smart Navigation

**Techfest IIT Bombay — Namma Space Challenge (Round 2)**

TrityaLok converts smartphone room walkthrough videos into calibrated, interactive 3D digital twins in the browser, paired with an obstacle-aware A\* navigation graph, live 2D radar minimap, 1:1 Scan-vs-CAD overlay verification, and spatial Q&A.

---

## Core Implemented Capabilities

- **3D Digital Twin Viewer (`SpaceViewer.tsx`):**
  - **Real 3D Scan Mode:** Loads denoised photogrammetry meshes (`.glb`/`.gltf`) and 3D Gaussian Splats (`.ply`/`.splat`) at eye-level interior spawn (`[0.35, 1.48, 0.72]`), with adaptive camera near-plane depth precision, Dollhouse section cutaway, `Photo` baked shading, and `Wireframe` inspection.
  - **Simulation Twin (CAD) & `1:1 Overlay` Compare:** Synchronized procedural CAD digital twin aligned 1:1 with the scanned space, plus translucent scan-over-CAD overlay mode for visual metric verification.
  - **Live 2D Spatial Minimap (`LivePositionMinimap.tsx`):** Displays the room boundary polygon, zone regions, clickable POI dots, active A\* route, obstacle hazards, and real-time user position + viewing cone.
  - **Interactive Tools:** First-person WASD + Mouse look (`VR Walk`) with collision bounds, click-to-pin `+ Pin POI` synced to backend, and 2-point `Measure` metric tape tool.
- **Obstacle-Aware A\* Pathfinding (`pathfinding_service.py` & `pathfinding.ts`):**
  - Computes shortest walkable routes with obstacle toggling (e.g., blocked center walkway), accessibility filtering, step-by-step distance/direction readouts, and animated 3D route preview.
- **Cloud & Local 3DGS Reconstruction Pipeline (`reconstruction_service.py`):**
  - Supports smartphone video ingestion via **KIRI Engine Open API**, **MakeSplat REST API**, or local calibrated benchmark mode, polling job telemetry until `.ply`/`.glb` delivery.
- **Grounded Spatial Assistant (`ai_service.py`):**
  - Deterministic keyword & tag matching strictly grounded in the loaded space POIs + optional browser Web Speech API synthesis (zero hallucinated landmarks).

---

## Project Structure

```text
TrityaLoka/
├── backend/
│   ├── main.py                        # FastAPI server, API routes & static dist hosting
│   ├── requirements.txt               # Python dependencies
│   ├── .env.example                   # API key template (DO NOT commit real .env keys)
│   ├── data/                          # Calibrated spatial graph JSONs
│   ├── models/schemas.py              # Pydantic request/response schemas
│   └── services/
│       ├── ai_service.py              # Grounded POI spatial assistant
│       ├── pathfinding_service.py     # Python A* router
│       └── reconstruction_service.py  # KIRI & MakeSplat 3DGS job orchestration
├── frontend/
│   ├── package.json                   # Node / React / Three.js dependencies
│   ├── vite.config.ts                 # Relative-base Vite config (compatible offline & hosted)
│   ├── public/models/                 # Optimized calibrated GLB mesh (7.09 MB)
│   └── src/                           # React UI, Zustand store, R3F 3D components
└── test/
    ├── reconstruction_test_runner.py  # Metric & NavMesh verification runner
    └── sample_dataset/                # Sample spatial JSONs
```

---

## Local Setup & Verification

### 1. Backend Setup (Python 3.10+)
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # Optional: add your KIRI_API_KEY / MAKESPLAT_API_KEY for cloud uploads
python main.py         # Runs FastAPI + built frontend on http://localhost:8000
```

### 2. Frontend Development / Build (Node.js 18+)
```bash
cd frontend
npm install
npm run dev            # Dev server on http://localhost:5173
npm run build          # TypeScript check + production bundle in frontend/dist/
```

### 3. Run Automated Spatial Verification Tests
```bash
python test/reconstruction_test_runner.py
```

---

## Third-Party Libraries, Services & Commercial Licensing

| Tool / Service | Purpose | License | Commercial Use |
|---|---|---|---|
| **React, TypeScript, Vite, Tailwind CSS** | Web UI framework & bundler | MIT | Yes |
| **Three.js, @react-three/fiber, @react-three/drei** | WebGL 3D scene & controls | MIT | Yes |
| **@mkkellogg/gaussian-splats-3d** | In-browser `.ply`/`.splat` Gaussian Splatting viewer | MIT | Yes |
| **Zustand & Lucide React** | Client state & SVG iconography | MIT / ISC | Yes |
| **FastAPI, Pydantic, Uvicorn** | REST API backend & validation | MIT / BSD | Yes |
| **COLMAP / Open3D (offline preprocessing)** | Camera pose SfM & Poisson/TSDF geometry cleanup | BSD-3 / MIT | Yes |
| **KIRI Engine Open API / MakeSplat API** | Cloud video-to-3DGS reconstruction (BYO API key via `.env`) | Commercial SaaS Terms | Yes |

> **Original Contribution:** Capture SOP workflow, outlier shard mesh cleaning + 2K texture optimization scripts, 1:1 calibrated Simulation CAD & Overlay mode, Live 2D Position Minimap, 3D Metric Tape Measure, dynamic A\* obstacle rerouting engine, backend API orchestration, and entire TrityaLok UI.
> **Security Note:** Never commit `backend/.env` or API keys to Git repositories.
