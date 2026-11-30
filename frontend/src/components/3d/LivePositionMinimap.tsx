import React, { useMemo, useState } from 'react';
import { Map as MapIcon, ChevronDown, ChevronUp, Compass } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface LivePositionMinimapProps {
  telemetry: { x: number; y: number; z: number; heading: number };
}

/**
 * Live 2D Spatial Radar & Blueprint Minimap (Round 1 Feedback #6 + dynamic boundary scaling).
 * Renders the calibrated room polygon, zone boxes, active A* route, obstacles,
 * clickable POI waypoints, and the user's real-time position & viewing cone.
 */
export const LivePositionMinimap: React.FC<LivePositionMinimapProps> = ({ telemetry }) => {
  const {
    building,
    selectedFloorId,
    selectedPoi,
    setSelectedPoi,
    setIsPoiModalOpen,
    activeRoute,
    showObstacles,
  } = useAppStore();

  const [collapsed, setCollapsed] = useState(false);

  const floor = useMemo(() => {
    if (selectedFloorId === 'all') return building.floors[0];
    return building.floors.find((f) => f.id === selectedFloorId) || building.floors[0];
  }, [building.floors, selectedFloorId]);

  const bounds = useMemo(() => {
    const pts = floor?.boundary?.length
      ? floor.boundary
      : [
          { x: -1.55, y: 0, z: -1.75 },
          { x: 1.95, y: 0, z: -1.75 },
          { x: 1.95, y: 0, z: -0.65 },
          { x: 0.85, y: 0, z: -0.65 },
          { x: 0.85, y: 0, z: 1.8 },
          { x: -1.55, y: 0, z: 1.8 },
        ];
    const xs = pts.map((p) => p.x);
    const zs = pts.map((p) => p.z);
    const minX = Math.min(...xs) - 0.35;
    const maxX = Math.max(...xs) + 0.35;
    const minZ = Math.min(...zs) - 0.35;
    const maxZ = Math.max(...zs) + 0.35;
    return {
      minX,
      maxX,
      minZ,
      maxZ,
      spanX: Math.max(0.5, maxX - minX),
      spanZ: Math.max(0.5, maxZ - minZ),
      pts,
    };
  }, [floor]);

  const W = 176;
  const H = 176;
  const toSvgX = (x: number) => ((x - bounds.minX) / bounds.spanX) * W;
  const toSvgY = (z: number) => ((z - bounds.minZ) / bounds.spanZ) * H;

  const boundaryPoly = bounds.pts.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.z).toFixed(1)}`).join(' ');

  // User position & FOV sector wedge (telemetry.heading: 0 deg = -Z North, +90 deg = +X East)
  const ux = Math.max(8, Math.min(W - 8, toSvgX(telemetry.x)));
  const uy = Math.max(8, Math.min(H - 8, toSvgY(telemetry.z)));
  const rad = (telemetry.heading * Math.PI) / 180;
  const fovHalf = (28 * Math.PI) / 180;
  const coneLen = 28;
  const x1 = ux + Math.sin(rad - fovHalf) * coneLen;
  const y1 = uy - Math.cos(rad - fovHalf) * coneLen;
  const x2 = ux + Math.sin(rad + fovHalf) * coneLen;
  const y2 = uy - Math.cos(rad + fovHalf) * coneLen;
  const conePath = `M ${ux.toFixed(1)} ${uy.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${coneLen} ${coneLen} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0F19]/92 backdrop-blur-xl border border-cyan-500/40 text-[11px] font-mono font-bold text-cyan-300 hover:border-cyan-400 shadow-2xl cursor-pointer transition-all"
        title="Show 2D Live Position Minimap"
      >
        <MapIcon className="w-3.5 h-3.5" />
        <span>2D Minimap</span>
        <ChevronUp className="w-3.5 h-3.5" />
      </button>
    );
  }

  return (
    <div className="w-[196px] bg-[#0B0F19]/92 backdrop-blur-2xl border border-cyan-500/35 rounded-2xl p-2.5 shadow-2xl pointer-events-auto select-none">
      <div className="flex items-center justify-between mb-1.5 px-0.5">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-cyan-300">
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>LIVE 2D MINIMAP</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-white/10 cursor-pointer"
          title="Minimize Minimap"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[156px] rounded-xl bg-[#070A0F] border border-[#1F293D]"
        role="img"
        aria-label="Live camera position inside scanned space minimap"
      >
        {/* Room Zones */}
        {floor?.rooms?.map((room) => {
          if (!room.bounds?.length) return null;
          const poly = room.bounds
            .map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.z).toFixed(1)}`)
            .join(' ');
          return (
            <polygon
              key={room.id}
              points={poly}
              fill={`${room.color_code || '#38BDF8'}18`}
              stroke={`${room.color_code || '#38BDF8'}55`}
              strokeWidth="0.8"
            />
          );
        })}

        {/* Calibrated Outer Perimeter */}
        <polygon
          points={boundaryPoly}
          fill="rgba(6, 182, 212, 0.05)"
          stroke="#00F2FE"
          strokeWidth="1.6"
        />

        {/* Active A* Path */}
        {activeRoute?.path_coordinates && activeRoute.path_coordinates.length > 1 && (
          <polyline
            points={activeRoute.path_coordinates
              .map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.z).toFixed(1)}`)
              .join(' ')}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Active Obstacles */}
        {showObstacles &&
          building.obstacles
            .filter((obs) => obs.active && obs.floor_id === (floor?.id ?? 1))
            .map((obs) => (
              <circle
                key={obs.id}
                cx={toSvgX(obs.coordinates.x)}
                cy={toSvgY(obs.coordinates.z)}
                r="3.2"
                fill="#EF4444"
                opacity="0.85"
              />
            ))}

        {/* Clickable POI Waypoints */}
        {building.pois
          .filter((p) => selectedFloorId === 'all' || p.floor_id === selectedFloorId)
          .map((poi) => {
            const isSel = selectedPoi?.id === poi.id;
            return (
              <g
                key={poi.id}
                onClick={() => {
                  setSelectedPoi(poi);
                  setIsPoiModalOpen(true);
                }}
                className="cursor-pointer"
              >
                <title>{poi.name}</title>
                <circle
                  cx={toSvgX(poi.coordinates.x)}
                  cy={toSvgY(poi.coordinates.z)}
                  r={isSel ? 4.8 : 3.2}
                  fill={isSel ? '#F43F5E' : '#38BDF8'}
                  stroke="#070A0F"
                  strokeWidth="1"
                />
              </g>
            );
          })}

        {/* Live User Viewing Cone & Position Pin */}
        <path d={conePath} fill="rgba(0, 242, 254, 0.28)" />
        <circle cx={ux} cy={uy} r="7.5" fill="rgba(0, 242, 254, 0.22)" />
        <circle cx={ux} cy={uy} r="4.2" fill="#00F2FE" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[9.5px] font-mono text-slate-400 px-0.5">
        <span>pos ({telemetry.x}, {telemetry.z})m</span>
        <span className="text-cyan-400 font-bold">{telemetry.heading}°</span>
      </div>
    </div>
  );
};
