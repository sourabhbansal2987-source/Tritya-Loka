import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { POI, POICategory } from '../../types';

export const CATEGORY_COLORS: Record<POICategory, string> = {
  Laboratory: '#8B5CF6',
  Classroom: '#9055FF',
  Reception: '#00F2FE',
  'Faculty Room': '#10B981',
  Washroom: '#06B6D4',
  Elevator: '#10B981',
  Staircase: '#F59E0B',
  Entrance: '#00F2FE',
  'Emergency Exit': '#EF4444',
  Cafeteria: '#F59E0B',
  'Study Area': '#38BDF8',
};

const _projVec = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();

interface SinglePoiMarkerProps {
  poi: POI;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}

const SinglePoiMarker: React.FC<SinglePoiMarkerProps> = ({
  poi,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const color = CATEGORY_COLORS[poi.category] || '#00F2FE';

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime();
      meshRef.current.position.y = poi.coordinates.y + 0.16 + Math.sin(t * 2.8 + poi.coordinates.x * 2) * 0.025;
      meshRef.current.rotation.y = t * 1.4;
    }
  });

  const scale = isSelected ? 1.25 : isHovered ? 1.15 : 1.0;

  return (
    <group position={[poi.coordinates.x, 0, poi.coordinates.z]}>
      {/* Ground Projection Anchor Ring (Scaled 1:1 to real meters) */}
      <mesh
        position={[0, Math.max(0.02, poi.coordinates.y - 0.04), 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.07, 0.11, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isSelected ? 0.9 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating Micro Crystal Beacon */}
      <group
        ref={meshRef}
        scale={[scale, scale, scale]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.052, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isSelected ? 1.0 : 0.6}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <ringGeometry args={[0.068, 0.082, 24]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.7} />
        </mesh>
      </group>
    </group>
  );
};

interface PoiMarkersProps {
  poiDomRefs?: React.MutableRefObject<Map<string, HTMLButtonElement | null>>;
}

export const PoiMarkers: React.FC<PoiMarkersProps> = ({ poiDomRefs }) => {
  const {
    building,
    selectedFloorId,
    selectedPoi,
    setSelectedPoi,
    hoveredPoi,
    setHoveredPoi,
    showPoiLabels,
  } = useAppStore();

  const visiblePois = building.pois.filter((poi) => {
    if (selectedFloorId === 'all') return true;
    return poi.floor_id === selectedFloorId;
  });

  // Project 3D POI label anchors into screen-space CSS transforms (zero drei Html portal unmount errors)
  useFrame(({ camera, size }) => {
    if (!poiDomRefs) return;
    if (!showPoiLabels) {
      poiDomRefs.current.forEach((el) => {
        if (el) el.style.display = 'none';
      });
      return;
    }

    camera.getWorldDirection(_camDir);
    visiblePois.forEach((poi) => {
      const el = poiDomRefs.current.get(poi.id);
      if (!el) return;

      _worldPos.set(poi.coordinates.x, poi.coordinates.y + 0.30, poi.coordinates.z);
      const toPointDot = _projVec.copy(_worldPos).sub(camera.position).dot(_camDir);
      if (toPointDot <= 0.08) {
        el.style.display = 'none';
        return;
      }

      _projVec.copy(_worldPos).project(camera);
      if (_projVec.z > 1 || _projVec.z < -1) {
        el.style.display = 'none';
        return;
      }

      const px = (_projVec.x * 0.5 + 0.5) * size.width;
      const py = (-_projVec.y * 0.5 + 0.5) * size.height;
      if (px < 16 || px > size.width - 16 || py < 48 || py > size.height - 24) {
        el.style.display = 'none';
        return;
      }

      el.style.display = 'flex';
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
    });
  });

  return (
    <group name="PoiMarkersLayer">
      {visiblePois.map((poi) => (
        <SinglePoiMarker
          key={poi.id}
          poi={poi}
          isSelected={selectedPoi?.id === poi.id}
          isHovered={hoveredPoi?.id === poi.id}
          onSelect={() => setSelectedPoi(poi)}
          onHover={(hovered) => setHoveredPoi(hovered ? poi : null)}
        />
      ))}
    </group>
  );
};
