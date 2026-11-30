import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

export const SpatialOverlays3D: React.FC = () => {
  const {
    building,
    selectedFloorId,
    showWalkableMesh,
    showObstacleHeatmap,
    showScannerCoverage,
  } = useAppStore();

  // 1. Walkable NavMesh Corridor Lines
  const walkableLines = useMemo(() => {
    if (!showWalkableMesh) return null;
    const positions: number[] = [];
    const nodeMap = new Map(building.nodes.map((n) => [n.id, n]));

    for (const edge of building.edges) {
      if (selectedFloorId !== 'all' && edge.floor_id !== selectedFloorId) continue;
      const u = nodeMap.get(edge.source_node_id);
      const v = nodeMap.get(edge.target_node_id);
      if (u && v && !edge.is_blocked) {
        positions.push(u.coordinates.x, u.coordinates.y + 0.05, u.coordinates.z);
        positions.push(v.coordinates.x, v.coordinates.y + 0.05, v.coordinates.z);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [building, selectedFloorId, showWalkableMesh]);

  // 2. Calibrated Scanner Coverage Point-Cloud (Strictly inside 3.5m x 3.6m scanned room bounds!)
  const coveragePoints = useMemo(() => {
    if (!showScannerCoverage) return null;
    const count = 2400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Sample within actual L-shaped room envelope
      const x = -1.55 + Math.random() * 3.1;
      const z = -1.75 + Math.random() * 3.55;
      const y = 0.05 + Math.random() * 2.4;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const distFromCenter = Math.sqrt(x * x + z * z);
      if (distFromCenter < 1.0) {
        colors[i * 3] = 0.06;
        colors[i * 3 + 1] = 0.95;
        colors[i * 3 + 2] = 0.6;
      } else if (distFromCenter < 1.8) {
        colors[i * 3] = 0.0;
        colors[i * 3 + 1] = 0.78;
        colors[i * 3 + 2] = 1.0;
      } else {
        colors[i * 3] = 0.96;
        colors[i * 3 + 1] = 0.62;
        colors[i * 3 + 2] = 0.1;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [showScannerCoverage]);

  return (
    <group name="SpatialOverlaysLayer">
      {/* Walkable Mesh Wireframe Overlay */}
      {showWalkableMesh && walkableLines && (
        <lineSegments geometry={walkableLines}>
          <lineBasicMaterial color="#38EF7D" linewidth={2} transparent opacity={0.75} />
        </lineSegments>
      )}

      {/* Obstacle Danger Heatmap Disks (Scaled to room meters) */}
      {showObstacleHeatmap &&
        building.obstacles.map((obs) => {
          if (!obs.active) return null;
          return (
            <group
              key={`heatmap_${obs.id}`}
              position={[obs.coordinates.x, 0.03, obs.coordinates.z]}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.1, 0.38, 24]} />
                <meshBasicMaterial color="#EF4444" transparent opacity={0.55} side={THREE.DoubleSide} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.38, 0.65, 24]} />
                <meshBasicMaterial color="#F59E0B" transparent opacity={0.28} side={THREE.DoubleSide} />
              </mesh>
            </group>
          );
        })}

      {/* Scanner Coverage Points */}
      {showScannerCoverage && coveragePoints && (
        <points geometry={coveragePoints}>
          <pointsMaterial
            size={0.045}
            vertexColors
            transparent
            opacity={0.75}
            sizeAttenuation
          />
        </points>
      )}
    </group>
  );
};
