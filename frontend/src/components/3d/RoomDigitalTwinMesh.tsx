import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

interface RoomDigitalTwinMeshProps {
  cutawayMode?: boolean;
}

/**
 * ROOM DIGITAL TWIN CAD MESH
 * Reconstructed 1:1 against cleaned photogrammetry ground truth (trityalok_scan_clean.glb):
 * - Main Room Footprint: X in [-1.55, +0.85]m (2.40m), Z in [-1.75, +1.80]m (3.55m)
 * - Doorway Corridor Alcove (NE): X in [+0.85, +1.95]m, Z in [-1.75, -0.65]m
 * - Height: 2.60m (auto-trimmed cleanly in Dollhouse Cutaway mode)
 */
export const RoomDigitalTwinMesh: React.FC<RoomDigitalTwinMeshProps> = ({ cutawayMode = false }) => {
  const { showObstacles, building } = useAppStore();
  const pulseLightRef = useRef<THREE.PointLight>(null);
  const luggageObs = building.obstacles.find((o) => o.id === 'obs_walkway_hazard');
  const wallHeight = cutawayMode ? 1.85 : 2.6;
  const wallY = wallHeight / 2;
  const wallSide = cutawayMode ? THREE.FrontSide : THREE.DoubleSide;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (pulseLightRef.current) {
      pulseLightRef.current.intensity = 1.0 + Math.sin(t * 2.5) * 0.2;
    }
  });

  return (
    <group name="ScannedRoomDigitalTwin">
      {/* ── L-SHAPED FLOOR SLAB (Exact 1:1 Match to Scanned Room) ── */}
      {/* Main Bedroom Floor: X [-1.55..0.85] (2.40m), Z [-1.75..1.80] (3.55m) -> center (-0.35, 0.025) */}
      <mesh position={[-0.35, -0.03, 0.025]} receiveShadow>
        <boxGeometry args={[2.4, 0.06, 3.55]} />
        <meshStandardMaterial color="#0C1322" roughness={0.35} metalness={0.5} />
        <Edges color="#00F2FE" threshold={15} />
      </mesh>
      {/* Doorway Corridor Alcove Floor: X [0.85..1.95] (1.10m), Z [-1.75..-0.65] (1.10m) -> center (1.40, -1.20) */}
      <mesh position={[1.4, -0.03, -1.2]} receiveShadow>
        <boxGeometry args={[1.1, 0.06, 1.1]} />
        <meshStandardMaterial color="#0C1322" roughness={0.35} metalness={0.5} />
        <Edges color="#00F2FE" threshold={15} />
      </mesh>

      {/* Architectural Metric Floor Grid */}
      <gridHelper args={[3.55, 14, '#00F2FE', '#1E293B']} position={[-0.35, 0.005, 0.025]} />

      {/* ── PERIMETER ARCHITECTURAL WALLS (Interior Facing FrontSide for Cutaway) ── */}
      {/* 1. West Wall (Left - behind Bed & Desk, inward normal +X) */}
      <mesh position={[-1.55, wallY, 0.025]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.55, wallHeight]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.62} roughness={0.25} side={wallSide} />
        <Edges color="#38BDF8" />
      </mesh>

      {/* 2. North Back Wall (spanning main room + doorway alcove, inward normal +Z) */}
      <mesh position={[0.2, wallY, -1.75]}>
        <planeGeometry args={[3.5, wallHeight]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.62} roughness={0.25} side={wallSide} />
        <Edges color="#38BDF8" />
      </mesh>

      {/* 3. South Wall (Foot/Back of Bed, inward normal -Z) */}
      <mesh position={[-0.35, wallY, 1.8]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.4, wallHeight]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.55} roughness={0.25} side={wallSide} />
        <Edges color="#38BDF8" />
      </mesh>

      {/* 4. East Main Room Partition Wall (Z from -0.65 to +1.80, inward normal -X) */}
      <mesh position={[0.85, wallY, 0.575]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.45, wallHeight]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.58} roughness={0.25} side={wallSide} />
        <Edges color="#38BDF8" />
      </mesh>

      {/* 5. Doorway Alcove South Side Wall (Z = -0.65, X from 0.85 to 1.95, inward normal -Z) */}
      <mesh position={[1.4, wallY, -0.65]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.1, wallHeight]} />
        <meshStandardMaterial color="#0F172A" transparent opacity={0.58} roughness={0.25} side={wallSide} />
        <Edges color="#38BDF8" />
      </mesh>

      {/* 6. Doorway Entry Frame / Threshold Arch at X = 1.92, Z = -1.20 */}
      <group position={[1.92, 1.05, -1.2]}>
        <mesh>
          <boxGeometry args={[0.06, 2.1, 0.96]} />
          <meshStandardMaterial color="#00F2FE" transparent opacity={0.14} />
          <Edges color="#00F2FE" />
        </mesh>
      </group>

      {/* ── CEILING TELEMETRY WIREFRAME (Hidden during Cutaway) ── */}
      {!cutawayMode && (
        <mesh position={[-0.35, 2.6, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 3.55]} />
          <meshStandardMaterial color="#090E1A" transparent opacity={0.45} side={THREE.DoubleSide} />
          <Edges color="#1E293B" />
        </mesh>
      )}

      {/* ══════════════════════════════════════════════════════════════
          CAD FURNITURE PRIMITIVES (Aligned 1:1 to Scanned Geometry)
         ══════════════════════════════════════════════════════════════ */}

      {/* A. MASTER BED STRUCTURE (West-South Zone: X=-0.95, Z=0.40) */}
      <group position={[-0.95, 0, 0.4]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.44, 1.85]} />
          <meshStandardMaterial color="#1E293B" roughness={0.6} />
          <Edges color="#10B981" threshold={15} />
        </mesh>
        {/* Mattress */}
        <mesh position={[0, 0.51, 0]} castShadow>
          <boxGeometry args={[1.0, 0.16, 1.78]} />
          <meshStandardMaterial color="#065F46" roughness={0.85} />
          <Edges color="#34D399" threshold={15} />
        </mesh>
        {/* Pillows */}
        <mesh position={[-0.2, 0.63, -0.68]} castShadow>
          <boxGeometry args={[0.38, 0.1, 0.28]} />
          <meshStandardMaterial color="#D1FAE5" roughness={0.9} />
        </mesh>
        <mesh position={[0.22, 0.63, -0.68]} castShadow>
          <boxGeometry args={[0.38, 0.1, 0.28]} />
          <meshStandardMaterial color="#D1FAE5" roughness={0.9} />
        </mesh>
      </group>

      {/* B. DESK & CURTAIN BAY (North-West Corner: X=-0.85, Z=-1.20) */}
      <group position={[-0.85, 0, -1.2]}>
        {/* Tabletop */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.06, 0.82]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.5} />
          <Edges color="#8B5CF6" threshold={15} />
        </mesh>
        {/* Legs */}
        {[[-0.42, -0.35], [0.42, -0.35], [-0.42, 0.35], [0.42, 0.35]].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx, 0.36, lz]}>
            <cylinderGeometry args={[0.025, 0.025, 0.72, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        ))}
        {/* Dual Screen Setup */}
        <mesh position={[0, 0.94, -0.22]} castShadow>
          <boxGeometry args={[0.64, 0.34, 0.03]} />
          <meshStandardMaterial color="#0F172A" metalness={0.8} />
          <Edges color="#00F2FE" />
        </mesh>
        {/* Curtain Panel Strip along NW Wall */}
        <mesh position={[0, 1.35, -0.5]}>
          <boxGeometry args={[1.05, 1.9, 0.06]} />
          <meshStandardMaterial color="#312E81" transparent opacity={0.35} />
          <Edges color="#818CF8" />
        </mesh>
      </group>

      {/* C. TV & MEDIA WALL CONSOLE (North Wall: X=0.15, Z=-1.68) */}
      <group position={[0.15, 1.15, -1.7]}>
        <mesh castShadow>
          <boxGeometry args={[0.96, 0.56, 0.04]} />
          <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.9} />
          <Edges color="#38BDF8" threshold={15} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.9, 0.5]} />
          <meshBasicMaterial color="#0284C7" transparent opacity={0.35} />
        </mesh>
      </group>

      {/* D. CORNER STORAGE RACK (East-South Wall: X=0.60, Z=1.32, cropped cleanly in cutaway) */}
      <group position={[0.6, 0, 1.32]}>
        <mesh position={[0, cutawayMode ? 0.45 : 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, cutawayMode ? 0.9 : 1.56, 0.78]} />
          <meshStandardMaterial
            color="#1E293B"
            roughness={0.5}
            metalness={0.4}
            transparent={cutawayMode}
            opacity={cutawayMode ? 0.58 : 0.92}
          />
          <Edges color="#F59E0B" threshold={15} />
        </mesh>
      </group>

      {/* E. DYNAMIC TOGGLEABLE WALKWAY OBSTACLE (When activated for A* Demo) */}
      {luggageObs && luggageObs.active && (
        <group position={[luggageObs.coordinates.x, 0.22, luggageObs.coordinates.z]}>
          <mesh castShadow>
            <boxGeometry args={[0.45, 0.44, 0.45]} />
            <meshStandardMaterial color="#EF4444" roughness={0.5} transparent opacity={0.85} />
            <Edges color="#FCA5A5" />
          </mesh>
        </group>
      )}

      {/* ── CEILING LIGHT ANCHOR ── */}
      <group position={[-0.25, 2.52, -0.1]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
          <meshBasicMaterial color="#E0F2FE" />
        </mesh>
        <pointLight ref={pulseLightRef} color="#E0F2FE" intensity={1.1} distance={5} decay={2} />
      </group>

      {/* ── PERMANENT OBSTACLE VOLUMES ── */}
      {showObstacles && (
        <group name="ObstacleHeatmapOverlays">
          <mesh position={[-0.95, 0.3, 0.4]}>
            <boxGeometry args={[1.08, 0.62, 1.88]} />
            <meshBasicMaterial color="#EF4444" wireframe transparent opacity={0.22} />
          </mesh>
          <mesh position={[-0.85, 0.45, -1.2]}>
            <boxGeometry args={[1.02, 0.9, 0.88]} />
            <meshBasicMaterial color="#EF4444" wireframe transparent opacity={0.22} />
          </mesh>
        </group>
      )}
    </group>
  );
};
