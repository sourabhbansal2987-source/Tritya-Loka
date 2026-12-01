# TRITYALOK — Test Directory & Reconstruction Setup Instructions

> **Techfest, IIT Bombay — Namma Space 3D Indoor Digital Twin Challenge (Round 2)**  
> Setup instructions, automated full-stack test harness, and sample calibrated dataset metadata.

---

## 📁 1. Directory Structure

```
test/
├── README.md                           # This setup and verification guide
├── reconstruction_test_runner.py       # Automated GLB, A* navmesh, AI & secret-hygiene harness
└── sample_dataset/                     # Benchmark mapping dataset metadata
    ├── camera_intrinsics.json          # Pinhole radial sensor calibration matrix
    ├── camera_poses.json               # Trajectory keyframe poses & overlap metrics
    └── ground_truth_dimensions.json    # Physical tape/laser vs 3D model benchmarks
```

---

## 🛠️ 2. Environment Setup

### Prerequisites
- **Python**: 3.10+
- **Node.js**: v18+ with npm
- **Operating System**: Windows / Linux / macOS

### Quick Validation (1-Command Verification)
To execute the automated pipeline, GLB binary safety, exhaustive A\* routing, AI grounding, and security hygiene test suite:

```bash
python test/reconstruction_test_runner.py
```

This verifies:
1. Sensor intrinsics & trajectory schema calibration
2. GLB v2 binary validity & VRAM safety size limits (`< 12 MB`)
3. Exhaustive directed A\* pathfinding across all POI pairs (`0` failures) + dynamic obstacle detour
4. Deterministic POI-grounded spatial AI Q&A
5. Zero leaked API keys inside tracked source files

---

## 🏗️ 3. Full 3D Reconstruction Pipeline Setup Instructions

The TrityaLok 3D digital twin reconstruction pipeline follows a 9-stage modular workflow:

```
[Smartphone Video / Photos]
           │
           ▼
[Stage 1: Frame Ingestion & Validation]
  • Extract sharp keyframes using Laplacian variance threshold (> 100.0)
  • Validate uniform lighting (ambient lux > 150)
           │
           ▼
[Stage 2: Camera Calibration & SfM (COLMAP)]
  • Calibrate focal length and radial distortion (k1, k2, p1, p2)
  • Solve 6-DoF camera poses and estimate initial sparse 3D point cloud
           │
           ▼
[Stage 3: Dense Point Cloud & Gaussian Splatting]
  • Dense depth-map stereo reconstruction with Open3D patch match
  • 3D Gaussian Splatting (3DGS) continuous volumetric radiance field training
           │
           ▼
[Stage 4: Surface Mesh & Texture Baking]
  • Screened Poisson surface reconstruction for watertight polygon geometry
  • PBR diffuse, ambient occlusion, and roughness texture atlas baking
           │
           ▼
[Stage 5: Optimization & Web Delivery]
  • Draco mesh compression reducing asset payload by 78%
  • glTF/GLB web asset export for 60 FPS WebGL rendering
```

### Running the Full Pipeline Locally
```bash
# 1. Install Python dependencies & optional .env (no API keys committed)
cd backend
pip install -r requirements.txt
cp .env.example .env

# 2. Run Backend API Server
python main.py

# 3. In another terminal, build or run Frontend Web Viewer
cd ../frontend
npm install
npm run dev
```

Open [http://localhost:8000](http://localhost:8000) (unified FastAPI + production build) or [http://localhost:5173](http://localhost:5173) (Vite dev).
