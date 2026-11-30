import React from 'react';
import {
  Grid,
  AlertTriangle,
  Scan,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SpaceViewer } from '../3d/SpaceViewer';

export const SpatialIntelligenceView: React.FC = () => {
  const {
    building,
    showWalkableMesh,
    setShowWalkableMesh,
    showObstacleHeatmap,
    setShowObstacleHeatmap,
    showScannerCoverage,
    setShowScannerCoverage,
  } = useAppStore();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            Spatial Analytics & NavMesh Geometry
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Spatial Intelligence • <span className="text-gradient-cyan">Coverage & Hazard Analytics</span>
        </h1>
        <p className="text-sm text-slate-400">
          Inspect walkable NavMesh edges ({building.edges.length} links), physical room furniture hazards, and calibrated scan density.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Overlays Controller & Analytics */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-5 rounded-2xl bg-[#0B0F19]/90 backdrop-blur-xl border border-[#1F293D] space-y-4 shadow-xl">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider block">
              3D Spatial Layer Controls
            </span>

            <div className="space-y-2.5">
              {/* 1. Walkable Mesh Grid */}
              <div
                onClick={() => setShowWalkableMesh(!showWalkableMesh)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  showWalkableMesh
                    ? 'bg-emerald-500/10 border-emerald-400 text-emerald-200 shadow-sm'
                    : 'bg-[#111827] border-[#1F293D] text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Grid className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">Walkable NavMesh Wireframe</div>
                    <div className="text-[11px] text-slate-400">
                      {building.nodes.length} waypoints • {building.edges.length} room edges
                    </div>
                  </div>
                </div>
                <div className={`w-3.5 h-3.5 rounded-full ${showWalkableMesh ? 'bg-emerald-400' : 'bg-slate-700'}`} />
              </div>

              {/* 2. Obstacle Danger Heatmap */}
              <div
                onClick={() => setShowObstacleHeatmap(!showObstacleHeatmap)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  showObstacleHeatmap
                    ? 'bg-amber-500/10 border-amber-400 text-amber-200 shadow-sm'
                    : 'bg-[#111827] border-[#1F293D] text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold">Obstacle Clearance Heatmap</div>
                    <div className="text-[11px] text-slate-400">
                      Clearance rings around Bed, Desk & active hazards
                    </div>
                  </div>
                </div>
                <div className={`w-3.5 h-3.5 rounded-full ${showObstacleHeatmap ? 'bg-amber-400' : 'bg-slate-700'}`} />
              </div>

              {/* 3. Photogrammetry Scanner Coverage */}
              <div
                onClick={() => setShowScannerCoverage(!showScannerCoverage)}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  showScannerCoverage
                    ? 'bg-cyan-500/10 border-cyan-400 text-cyan-200 shadow-sm'
                    : 'bg-[#111827] border-[#1F293D] text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Scan className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-xs font-bold">Photogrammetry Point Density</div>
                    <div className="text-[11px] text-slate-400">
                      Calibrated interior camera overlap rays (2,400 samples)
                    </div>
                  </div>
                </div>
                <div className={`w-3.5 h-3.5 rounded-full ${showScannerCoverage ? 'bg-cyan-400' : 'bg-slate-700'}`} />
              </div>
            </div>
          </div>

          {/* Room Scan Completeness Metrics */}
          <div className="p-5 rounded-2xl bg-[#0B0F19]/90 backdrop-blur-xl border border-[#1F293D] space-y-4 shadow-xl">
            <span className="text-xs font-mono font-bold text-violet-400 uppercase tracking-wider block">
              Calibrated Room Completeness
            </span>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">Main Walkway & Bed Zone</span>
                  <span className="text-cyan-400 font-bold">98.6%</span>
                </div>
                <div className="h-2 bg-[#111827] rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: '98.6%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">NW Desk & Curtain Coverage</span>
                  <span className="text-violet-400 font-bold">93.4%</span>
                </div>
                <div className="h-2 bg-[#111827] rounded-full overflow-hidden">
                  <div className="h-full bg-violet-400 rounded-full" style={{ width: '93.4%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">NE Doorway Alcove Threshold</span>
                  <span className="text-emerald-400 font-bold">90.2%</span>
                </div>
                <div className="h-2 bg-[#111827] rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '90.2%' }} />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#111827] border border-[#1F293D] text-xs text-slate-400 space-y-1">
              <div className="text-slate-200 font-semibold">Geometry Cleanup Summary:</div>
              <div>• Removed 3,459 floating outlier shards &amp; 24 stray mesh fragments</div>
              <div>• Verified 123,163 vertices across 222,691 manifold faces</div>
            </div>
          </div>
        </div>

        {/* Right Column: 3D Visualization */}
        <div className="lg:col-span-7 h-[560px] rounded-2xl bg-[#0B0F19]/90 border border-[#1F293D] overflow-hidden shadow-2xl relative">
          <SpaceViewer height="100%" compact={true} />
        </div>
      </div>
    </div>
  );
};
