import React from 'react';
import {
  Cpu,
  X,
  Layers,
  Box,
  Compass,
  Route,
  Bot,
  Glasses,
  CheckCircle2,
  FileCode,
  Sparkles
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const TechSpecsDrawer: React.FC = () => {
  const { isTechSpecsOpen, setIsTechSpecsOpen } = useAppStore();

  if (!isTechSpecsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-surface-card border border-surface-border rounded-3xl shadow-2xl overflow-hidden p-6 max-h-[90vh] overflow-y-auto space-y-6">
        {/* Close Button */}
        <button
          onClick={() => setIsTechSpecsOpen(false)}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-surface-elevated transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              System Architecture & Competition Documentation
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>TRITYALOK Technical Specifications</span>
          </h2>
          <p className="text-xs text-slate-400">
            Engineered for Techfest IIT Bombay — Namma Space 3D Indoor Digital Twin Challenge.
          </p>
        </div>

        {/* Competition Rounds Alignment */}
        <div className="p-4 rounded-2xl bg-surface-elevated border border-surface-border space-y-3">
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
            Competition Rounds Roadmap Compliance
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-surface-border space-y-1">
              <div className="text-cyan-400 font-bold font-mono">ROUND 1 (Completed)</div>
              <div className="font-semibold text-slate-200">3D Reconstruction + Roaming</div>
              <div className="text-[11px] text-slate-400">
                Smartphone photogrammetry &amp; 3DGS viewer, denoised mesh (123k verts, 2K sRGB), Interior/Dollhouse/VR Walk exploration.
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-surface-border space-y-1">
              <div className="text-violet-400 font-bold font-mono">ROUND 2 (Current Build)</div>
              <div className="font-semibold text-slate-200">POIs, Minimap &amp; Obstacle A*</div>
              <div className="text-[11px] text-slate-400">
                6 calibrated room POIs + custom +Pin POI, 1:1 CAD Overlay Compare, Live 2D Minimap, Metric Tape Measure, dynamic A* rerouting.
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-surface-border space-y-1">
              <div className="text-emerald-400 font-bold font-mono">CLOUD + LOCAL PIPELINE</div>
              <div className="font-semibold text-slate-200">3DGS Engine &amp; Licensing</div>
              <div className="text-[11px] text-slate-400">
                Commercial-safe open-source stack (MIT / BSD-3 / Apache-2.0) + optional KIRI Engine / MakeSplat 3DGS video-to-PLY cloud API.
              </div>
            </div>
          </div>
        </div>

        {/* Technical Architecture Stack */}
        <div className="space-y-3">
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider block">
            Architectural Modules &amp; Commercial Licensing Compliance
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* 1. 3D Graphics & Engine */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-surface-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <Box className="w-4 h-4 text-cyan-400" />
                <span>Frontend 3D Digital Twin Viewer (MIT)</span>
              </div>
              <ul className="text-slate-400 space-y-1 text-[11px]">
                <li>• React 19, TypeScript, Vite, Tailwind CSS (MIT License)</li>
                <li>• Three.js, @react-three/fiber, @react-three/drei (MIT)</li>
                <li>• @mkkellogg/gaussian-splats-3d .ply/.splat viewer (MIT)</li>
                <li>• Live 2D Minimap, 1:1 Scan/CAD Overlay, 3D Tape Measure</li>
              </ul>
            </div>

            {/* 2. Reconstruction Pipeline */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-surface-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <Layers className="w-4 h-4 text-violet-400" />
                <span>Reconstruction, Backend &amp; A* Core</span>
              </div>
              <ul className="text-slate-400 space-y-1 text-[11px]">
                <li>• FastAPI &amp; Pydantic backend (MIT License)</li>
                <li>• Custom mesh cleaner: connected-component shard pruning + 2K sRGB repack</li>
                <li>• Cloud 3DGS APIs: KIRI Engine Open API &amp; MakeSplat REST API (Commercial Terms)</li>
                <li>• Zero non-commercial weights (excludes INRIA 3DGS / DUSt3R weights)</li>
              </ul>
            </div>

            {/* 3. Obstacle-Aware Pathfinding */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-surface-border space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <Route className="w-4 h-4 text-emerald-400" />
                <span>Obstacle-Aware A* &amp; Spatial Grounding</span>
              </div>
              <ul className="text-slate-400 space-y-1 text-[11px]">
                <li>• Original A* 3D NavMesh engine (Python + TypeScript parity)</li>
                <li>• Real-time edge blocking &amp; obstacle hazard rerouting</li>
                <li>• Deterministic keyword spatial Q&amp;A grounded strictly in room POIs</li>
                <li>• Web Speech API synthesis for accessible guidance</li>
              </ul>
            </div>

            {/* 4. API vs GPU Cost Analysis */}
            <div className="p-4 rounded-xl bg-surface-elevated border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>API vs Own GPU Cost Analysis</span>
              </div>
              <ul className="text-slate-400 space-y-1 text-[11px]">
                <li>• <strong>Cloud API (KIRI / MakeSplat):</strong> ~₹15–₹45 ($0.20–$0.55) per room scan, ₹0 idle capex, ideal for MVP &amp; bursts (&lt; 90 scans/mo).</li>
                <li>• <strong>Rented GPU (RunPod RTX 4090):</strong> ~₹35–₹55/hr (~₹20/room @ 25 min), flexible batch queue, ~38–40 scans break-even.</li>
                <li>• <strong>Own GPU Server (RTX 4090 rig ~₹2.2L):</strong> Lowest unit electricity cost (~₹4/scan), break-even vs cloud at ~5,000+ scans.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() => setIsTechSpecsOpen(false)}
            className="py-2.5 px-6 rounded-xl font-bold text-xs bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors shadow-cyan-glow"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
};
