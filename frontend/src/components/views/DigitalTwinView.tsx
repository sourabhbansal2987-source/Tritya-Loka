import React from 'react';
import {
  MapPin,
  Route,
  Eye,
  Grid,
  AlertTriangle,
  Box,
  ArrowRight
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SpaceViewer } from '../3d/SpaceViewer';
import { formatZoneCategory } from '../../data/sampleBuildingData';

export const DigitalTwinView: React.FC = () => {
  const {
    building,
    viewMode,
    setViewMode,
    twinDisplayType,
    selectedPoi,
    setSelectedPoi,
    setActiveSection,
    setStartNodeId,
    setDestinationPoiId,
    calculateCurrentRoute,
    showPoiLabels,
    setShowPoiLabels,
    showObstacles,
    setShowObstacles,
    showWalkableMesh,
    setShowWalkableMesh,
  } = useAppStore();

  const handleNavigateHere = () => {
    if (!selectedPoi) return;
    const defaultStart = building.nodes.find((n) => n.walkable)?.id || building.nodes[0]?.id || 'node_entrance';
    setStartNodeId(defaultStart);
    setDestinationPoiId(selectedPoi.id);
    calculateCurrentRoute();
    setActiveSection('navigation');
  };

  return (
    <div className="relative w-full h-[calc(100vh-4.5rem)] flex flex-col overflow-hidden bg-[#070A0F]">
      {/* Full-Bleed Unified 3D Viewport (HUD managed cleanly inside SpaceViewer with ZERO overlap) */}
      <div className="flex-1 w-full h-full relative">
        <SpaceViewer height="100%" />

        {/* BOTTOM-LEFT COMPACT LAYER & STATUS STRIP (Zero overlap with top HUD!) */}
        <div className="absolute bottom-3 left-3 z-10 hidden sm:flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="bg-[#0B0F19]/90 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-[#1F293D] shadow-lg flex items-center gap-2 text-[11px] font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-slate-200 font-bold">{building.name}</span>
            <span className="text-slate-600">•</span>
            <span
              className={
                twinDisplayType === 'scan'
                  ? 'text-cyan-400'
                  : twinDisplayType === 'overlay'
                  ? 'text-emerald-400'
                  : 'text-purple-400'
              }
            >
              {twinDisplayType === 'scan'
                ? 'Real 3D Photogrammetry'
                : twinDisplayType === 'overlay'
                ? '1:1 Scan + CAD Overlay'
                : 'CAD Digital Twin (1:1)'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-[#0B0F19]/90 backdrop-blur-xl p-1 rounded-xl border border-[#1F293D] shadow-lg">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'floorplan' ? 'explore' : 'floorplan')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                viewMode === 'floorplan'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>{viewMode === 'floorplan' ? '2D Plan Active' : '2D Top Plan'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPoiLabels(!showPoiLabels)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                showPoiLabels
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>POIs ({building.pois.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowWalkableMesh(!showWalkableMesh)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                showWalkableMesh
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>NavMesh</span>
            </button>

            <button
              type="button"
              onClick={() => setShowObstacles(!showObstacles)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                showObstacles
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Obstacles</span>
            </button>
          </div>
        </div>

        {/* FLOATING POI QUICK INSPECTION DRAWER (Positioned cleanly below top HUD at top-16) */}
        {selectedPoi && (
          <div className="absolute top-16 left-3 z-10 w-76 max-w-[calc(100vw-1.5rem)] bg-[#0B0F19]/95 backdrop-blur-2xl p-4 rounded-2xl border border-cyan-500/40 shadow-2xl pointer-events-auto space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold uppercase border border-cyan-500/40 whitespace-nowrap">
                  {formatZoneCategory(selectedPoi.category)}
                </span>
                <h3 className="text-sm font-extrabold text-white mt-1">{selectedPoi.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPoi(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#172033] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedPoi.description}</p>

            <div className="text-[11px] font-mono pt-2 border-t border-[#1F293D] space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">ZONE ID</span>
                <span className="text-slate-200 font-bold">{selectedPoi.room_number || 'Scanned Spot'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">COORDINATES</span>
                <span className="text-cyan-400">
                  ({selectedPoi.coordinates.x}, {selectedPoi.coordinates.y}, {selectedPoi.coordinates.z})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNavigateHere}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 transition-all shadow-cyan-glow"
            >
              <Route className="w-3.5 h-3.5" />
              <span>A* Navigate from Doorway</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
