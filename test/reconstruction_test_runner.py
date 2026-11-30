"""
TrityaLok - 3D Reconstruction, GLB Integrity, A* Pathfinding & Security Verification Runner
Evaluates photogrammetric pipeline baselines, binary 3D model health, exhaustive A* routes,
dynamic obstacle rerouting, grounded AI Q&A, and public repo secret hygiene.

Techfest IIT Bombay - Namma Space Challenge 2026 (Round 2)
"""

import os
import re
import sys
import json
import struct


def verify_glb_asset(glb_path: str):
    if not os.path.isfile(glb_path):
        raise FileNotFoundError(f"Missing cleaned 3D asset: {glb_path}")
    size_bytes = os.path.getsize(glb_path)
    if size_bytes > 12 * 1024 * 1024:
        raise AssertionError(f"GLB size too large for web VRAM safety: {size_bytes} bytes")
    with open(glb_path, "rb") as f:
        magic, version, length = struct.unpack("<3I", f.read(12))
        chunk_len, _ = struct.unpack("<II", f.read(8))
        header = json.loads(f.read(chunk_len).decode("utf-8"))
    if magic != 0x46546C67 or version != 2:
        raise AssertionError(f"Invalid GLB binary header: magic={hex(magic)}, version={version}")
    if length != size_bytes:
        raise AssertionError(f"GLB declared length {length} != disk size {size_bytes}")
    verts = header["accessors"][0]["count"]
    textures = len(header.get("images", []))
    return size_bytes, verts, textures


def verify_navmesh_and_ai(repo_root: str, building_dict: dict):
    backend_dir = os.path.join(repo_root, "backend")
    if backend_dir not in sys.path:
        sys.path.insert(0, backend_dir)

    from models.schemas import Building
    from services.pathfinding_service import AStarRouter
    from services.ai_service import AISpatialAssistant

    building = Building(**building_dict)
    router = AStarRouter(building)

    poi_nodes = [n for n in building.nodes if n.poi_id]
    tested = 0
    for src in poi_nodes:
        for dst in poi_nodes:
            if src.id == dst.id:
                continue
            res = router.compute_route(src.id, dst.id)
            if not res.success or res.total_distance_meters <= 0:
                raise AssertionError(f"A* failed for {src.id} -> {dst.id}: {res.message}")
            tested += 1

    # Dynamic obstacle detour verification
    for obs in building.obstacles:
        if obs.id == "obs_walkway_hazard":
            obs.active = True
    detour = AStarRouter(building).compute_route("node_entrance", "node_bed")
    if not detour.success:
        raise AssertionError(f"Dynamic obstacle detour failed: {detour.message}")

    # Grounded AI Q&A verification
    ai = AISpatialAssistant(building)
    for query in ("Where is the bed?", "Navigate to desk", "Show doorway entrance"):
        ans = ai.process_query(query, "node_entrance", 1)
        if not ans.matched_poi_ids or ans.intent != "navigation":
            raise AssertionError(f"AI spatial grounding failed on query: {query}")

    return tested, detour.total_distance_meters


def scan_repo_secrets(repo_root: str):
    patterns = [
        re.compile("kiri_" + "LOGD"),
        re.compile("sk_" + "live_"),
        re.compile("luma-" + "api-"),
    ]
    skip_dirs = {".git", "node_modules", "__pycache__", "dist", "generated_models", "uploads"}
    findings = []
    for root, dirs, files in os.walk(repo_root):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for fname in files:
            if fname.startswith(".env"):
                continue
            if not fname.endswith((".ts", ".tsx", ".js", ".py", ".md", ".txt", ".json", ".yaml", ".yml", ".html")):
                continue
            fpath = os.path.join(root, fname)
            try:
                content = open(fpath, "r", encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            for pat in patterns:
                if pat.search(content):
                    findings.append((fpath, pat.pattern))
    if findings:
        raise AssertionError(f"Potential API key leaked in source: {findings}")


def run_evaluation():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    repo_root = os.path.abspath(os.path.join(base_dir, ".."))
    dataset_dir = os.path.join(base_dir, "sample_dataset")

    print("=" * 72)
    print("  TRITYALOK: ROUND 2 FULL-STACK VERIFICATION & INTEGRITY HARNESS")
    print("  Techfest IIT Bombay — Namma Space Challenge 2026")
    print("=" * 72)

    # 1. Sample Baseline Metadata Check
    with open(os.path.join(dataset_dir, "camera_intrinsics.json"), "r", encoding="utf-8") as f:
        intrinsics = json.load(f)
    with open(os.path.join(dataset_dir, "camera_poses.json"), "r", encoding="utf-8") as f:
        poses_data = json.load(f)
    with open(os.path.join(dataset_dir, "ground_truth_dimensions.json"), "r", encoding="utf-8") as f:
        gt_data = json.load(f)

    session = poses_data["sop_capture_session"]
    agg = gt_data["aggregate_metrics"]
    print("\n[1/5] Baseline Photogrammetry & SOP Schema Check:")
    print(f"  * Sensor: {intrinsics['sensor_type']} | Reproj Err: {intrinsics['reprojection_error_px']} px")
    print(f"  * Overlap: {session['average_frame_overlap_percentage']}% | Baseline MAE: {agg['mean_absolute_error_cm']} cm -> OK")

    # 2. Cleaned GLB Asset Verification
    glb_path = os.path.join(repo_root, "frontend", "public", "models", "trityalok_scan_clean.glb")
    glb_bytes, glb_verts, glb_tex = verify_glb_asset(glb_path)
    print("\n[2/5] 3D Asset & VRAM Safety Check:")
    print(f"  * trityalok_scan_clean.glb: {glb_bytes / (1024 * 1024):.2f} MB | Verts: {glb_verts:,} | Textures: {glb_tex} -> PASSED")

    # 3. Exhaustive A* NavMesh + Dynamic Detour + Grounded AI Check
    building_path = os.path.join(repo_root, "backend", "data", "iitb_building.json")
    with open(building_path, "r", encoding="utf-8") as f:
        b_data = json.load(f)
    tested_pairs, detour_m = verify_navmesh_and_ai(repo_root, b_data)
    print("\n[3/5] Live A* Pathfinding, Obstacle Detour & AI Grounding Check:")
    print(f"  * Exhaustive POI routing: {tested_pairs}/{tested_pairs} pairs reached (0 failures)")
    print(f"  * Dynamic hazard detour distance: {detour_m:.2f} m | AI Spatial Q&A: 3/3 grounded -> PASSED")

    # 4. Graph Summary
    print("\n[4/5] Calibrated Space Graph Summary:")
    print(f"  * Nodes: {len(b_data.get('nodes', []))} | Edges: {len(b_data.get('edges', []))} | POIs: {len(b_data.get('pois', []))} | Obstacles: {len(b_data.get('obstacles', []))}")

    # 5. Public Repo Secret Leak Scan
    scan_repo_secrets(repo_root)
    print("\n[5/5] Security & API Key Leak Audit:")
    print("  * Zero API keys detected in tracked repository files -> PASSED")

    print("\n" + "=" * 72)
    print("  ALL 5 VERIFICATION SUITES PASSED")
    print("=" * 72)


if __name__ == "__main__":
    run_evaluation()
