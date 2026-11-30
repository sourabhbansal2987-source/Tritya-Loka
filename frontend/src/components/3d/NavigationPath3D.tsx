import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

export const NavigationPath3D: React.FC = () => {
  const { activeRoute, showNavigationPath } = useAppStore();
  const pulseSphereRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Group>(null);

  const points = useMemo(() => {
    if (!activeRoute || !activeRoute.success || activeRoute.path_coordinates.length < 2) {
      return [];
    }
    return activeRoute.path_coordinates.map(
      (c) => new THREE.Vector3(c.x, c.y + 0.06, c.z)
    );
  }, [activeRoute]);

  const curve = useMemo(() => {
    if (points.length < 2) return null;
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.15);
  }, [points]);

  const tubeGeometry = useMemo(() => {
    if (!curve) return null;
    return new THREE.TubeGeometry(curve, points.length * 12, 0.025, 8, false);
  }, [curve]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (curve && pulseSphereRef.current) {
      // Loop moving light along curve
      const loopTime = 3.0;
      const progress = (t % loopTime) / loopTime;
      const pos = curve.getPointAt(progress);
      pulseSphereRef.current.position.copy(pos);
    }

    if (beaconRef.current) {
      beaconRef.current.rotation.y = t * 2.0;
    }
  });

  if (!showNavigationPath || !activeRoute || !activeRoute.success || points.length < 2) {
    return null;
  }

  const destinationPoint = points[points.length - 1];
  const startPoint = points[0];

  return (
    <group name="NavigationPathLayer">
      {/* 3D Glowing Path Tube */}
      {tubeGeometry && (
        <mesh geometry={tubeGeometry}>
          <meshStandardMaterial
            color="#00F2FE"
            emissive="#00C8FF"
            emissiveIntensity={0.8}
            roughness={0.2}
            metalness={0.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Moving Pulsing Orb along the spline */}
      {curve && (
        <mesh ref={pulseSphereRef}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color="#FFFFFF" />
          <pointLight color="#00F2FE" intensity={2} distance={2.5} />
        </mesh>
      )}

      {/* Turn Waypoint Dots */}
      {points.map((pt, idx) => (
        <mesh key={`waypoint_${idx}`} position={[pt.x, pt.y, pt.z]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color="#00F2FE" />
        </mesh>
      ))}

      {/* Destination Arrival Hologram Beacon */}
      {destinationPoint && (
        <group ref={beaconRef} position={[destinationPoint.x, destinationPoint.y + 0.15, destinationPoint.z]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.01, 0.25, 16]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.5} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
            <ringGeometry args={[0.12, 0.18, 24]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.8} />
          </mesh>
        </group>
      )}

      {/* Start Point Marker */}
      {startPoint && (
        <mesh position={[startPoint.x, startPoint.y + 0.05, startPoint.z]}>
          <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
          <meshBasicMaterial color="#3B82F6" />
        </mesh>
      )}
    </group>
  );
};
