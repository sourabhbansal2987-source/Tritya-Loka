import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';

export const AnimatedAvatar: React.FC = () => {
  const {
    activeRoute,
    isNavigating,
    isPlayingAnimation,
    setIsPlayingAnimation,
    animationProgress,
    setAnimationProgress,
    currentStepIndex,
    setCurrentStepIndex,
  } = useAppStore();

  const avatarRef = useRef<THREE.Group>(null);
  const rotorRef1 = useRef<THREE.Mesh>(null);
  const rotorRef2 = useRef<THREE.Mesh>(null);
  const rotorRef3 = useRef<THREE.Mesh>(null);
  const rotorRef4 = useRef<THREE.Mesh>(null);

  const points = useMemo(() => {
    if (!activeRoute || !activeRoute.success || activeRoute.path_coordinates.length < 2) {
      return [];
    }
    return activeRoute.path_coordinates.map(
      (c) => new THREE.Vector3(c.x, c.y + 0.35, c.z)
    );
  }, [activeRoute]);

  const curve = useMemo(() => {
    if (points.length < 2) return null;
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.15);
  }, [points]);

  useFrame((state, delta) => {
    // Spin drone rotors
    const rotorSpeed = 25.0 * delta;
    if (rotorRef1.current) rotorRef1.current.rotation.y += rotorSpeed;
    if (rotorRef2.current) rotorRef2.current.rotation.y -= rotorSpeed;
    if (rotorRef3.current) rotorRef3.current.rotation.y += rotorSpeed;
    if (rotorRef4.current) rotorRef4.current.rotation.y -= rotorSpeed;

    if (!curve || !avatarRef.current) return;

    if (isPlayingAnimation) {
      // Speed calibrated to route distance in small room (~5 seconds total)
      const travelSpeed = 0.2 * delta;
      const newProgress = Math.min(1.0, animationProgress + travelSpeed);
      setAnimationProgress(newProgress);

      const pos = curve.getPointAt(newProgress);
      avatarRef.current.position.copy(pos);

      // Orientation / look ahead
      if (newProgress < 0.99) {
        const lookTarget = curve.getPointAt(Math.min(1.0, newProgress + 0.02));
        avatarRef.current.lookAt(lookTarget);
      }

      // Update current navigation step index based on progress
      if (activeRoute?.turn_by_turn && activeRoute.turn_by_turn.length > 0) {
        const stepIdx = Math.min(
          activeRoute.turn_by_turn.length - 1,
          Math.floor(newProgress * activeRoute.turn_by_turn.length)
        );
        if (stepIdx !== currentStepIndex) {
          setCurrentStepIndex(stepIdx);
        }
      }

      if (newProgress >= 1.0) {
        setIsPlayingAnimation(false);
      }
    } else if (animationProgress > 0) {
      const pos = curve.getPointAt(animationProgress);
      avatarRef.current.position.copy(pos);
    }
  });

  if (!isNavigating || !activeRoute || !activeRoute.success || points.length < 2) {
    return null;
  }

  const initialPos = points[0];

  return (
    <group
      ref={avatarRef}
      position={[initialPos.x, initialPos.y, initialPos.z]}
      scale={[0.18, 0.18, 0.18]}
    >
      {/* Central Drone Chassis */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.18, 0.7]} />
        <meshStandardMaterial
          color="#0B0F19"
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* Cyber Glow Core */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial
          color="#00F2FE"
          emissive="#00F2FE"
          emissiveIntensity={1.2}
        />
        <pointLight color="#00F2FE" intensity={2.5} distance={2.5} />
      </mesh>

      {/* Drone Arms & Rotors */}
      {[
        { x: 0.45, z: 0.45, ref: rotorRef1 },
        { x: -0.45, z: 0.45, ref: rotorRef2 },
        { x: 0.45, z: -0.45, ref: rotorRef3 },
        { x: -0.45, z: -0.45, ref: rotorRef4 },
      ].map((arm, i) => (
        <group key={i} position={[arm.x, 0.05, arm.z]}>
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh ref={arm.ref} position={[0, 0.08, 0]}>
            <boxGeometry args={[0.5, 0.015, 0.06]} />
            <meshBasicMaterial color="#00C8FF" transparent opacity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Downward Projecting Scanner Cone */}
      <mesh position={[0, -0.4, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.4, 0.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#00F2FE"
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
