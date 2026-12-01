# TRITYALOK — Security & Hygiene Assessment (Round 2)

**Project:** TrityaLok (3D Indoor Digital Twin & Obstacle-Aware Navigation)  
**Competition:** Techfest, IIT Bombay — *Namma Space 2026* (Round 2)  
**Frontend URL:** https://trityaloka.onrender.com/  
**Backend URL:** https://trityalok.development.catalystappsail.in  
**Repository:** https://github.com/sourabhbansal2987-source/Tritya-Loka

---

## Key Security & Hygiene Controls

1. **Zero Committed Secrets:** `backend/.env` and build staging folders are `.gitignore`d; template variables live in `backend/.env.example`. Verified via `scan_repo_secrets()` inside `test/reconstruction_test_runner.py`.
2. **Path Traversal Protection (`backend/main.py`):** Canonical `os.path.abspath` containment check prevents directory traversal across static serving and `/api/models/{filename}` (`os.path.basename` sanitization).
3. **Typed Request Validation:** All routing, POI creation, and AI endpoints enforce Pydantic v2 schemas.
4. **WebGL Resilience:** Three.js `ModelErrorBoundary`, explicit buffer cleanup, texture downscaling (`2048px`/`1024px`), and an interactive 2D spatial blueprint fallback protect against GPU context loss.
5. **Commercial License Safety:** Zero non-commercial dependencies or restrictive model weights are included.
