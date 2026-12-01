import React, {
  useRef,
  useEffect,
  useState,
  Suspense,
  Component,
  ErrorInfo,
  ReactNode,
  useMemo,
  useCallback
} from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Line } from '@react-three/drei';
import * as THREE from 'three';
import * as GaussianSplats3D from '@mkkellogg/gaussian-splats-3d';
import {
  Maximize2,
  RotateCcw,
  Upload,
  Footprints,
  Loader2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sliders,
  Compass,
  Box,
  Camera,
  MapPin,
  Glasses,
  Eye,
  X,
  Plus,
  Layers,
  Ruler
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { RoomDigitalTwinMesh } from './RoomDigitalTwinMesh';
import { PoiMarkers, CATEGORY_COLORS } from './PoiMarkers';
import { NavigationPath3D } from './NavigationPath3D';
import { AnimatedAvatar } from './AnimatedAvatar';
import { SpatialOverlays3D } from './SpatialOverlays3D';
import { LivePositionMinimap } from './LivePositionMinimap';
import { PoiDetailModal } from '../common/PoiDetailModal';
import { Building, POICategory } from '../../types';
import { createPoiOnBackend, BACKEND_URL } from '../../services/api';

/* ── Shared Dynamic Space Bounds & Camera Anchors ── */
function computeSpaceMetrics(building: Building) {
  const pts = building.floors[0]?.boundary?.length
    ? building.floors[0].boundary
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
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);
  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  const spanX = Math.max(1.5, maxX - minX);
  const spanZ = Math.max(1.5, maxZ - minZ);
  const maxSpan = Math.max(spanX, spanZ);

  const isBenchmark = building.id === 'trityalok_resident_space';
  const spawn = building.default_spawn
    ? [building.default_spawn.x, building.default_spawn.y, building.default_spawn.z]
    : isBenchmark
    ? [0.35, 1.48, 0.72]
    : [centerX + spanX * 0.08, 1.48, centerZ + spanZ * 0.14];
  const target = building.default_target
    ? [building.default_target.x, building.default_target.y, building.default_target.z]
    : isBenchmark
    ? [-0.35, 0.85, -0.45]
    : [centerX, 0.9, centerZ];

  return {
    pts,
    minX,
    maxX,
    minZ,
    maxZ,
    centerX,
    centerZ,
    spanX,
    spanZ,
    maxSpan,
    spawn,
    target,
    box3: new THREE.Box3(
      new THREE.Vector3(minX - 0.1, 0, minZ - 0.1),
      new THREE.Vector3(maxX + 0.1, 2.8, maxZ + 0.1)
    ),
  };
}

/* ── Camera Presets ── */
export type CameraViewMode = 'interior' | 'walk' | 'dollhouse' | 'floorplan';
export type ShadingMode = 'photo' | 'pbr' | 'wireframe';

export interface ScanTransform {
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  cropYMax: number; // percentage 30..100
}

const DEFAULT_TRANSFORM: ScanTransform = {
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  scale: 1.0,
  cropYMax: 100,
};

/* ── Error Boundary to gracefully fall back to matching Simulation Twin CAD ── */
interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
  onError?: () => void;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('3D asset load fallback triggered:', error, info);
    this.props.onError?.();
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/* ── Cleaned GLB Photogrammetry Model Renderer ── */
interface PrebuiltModelProps {
  url: string;
  cutawayMode: boolean;
  overlayMode?: boolean;
  shadingMode: ShadingMode;
  transform: ScanTransform;
  pinMode: boolean;
  onPickPoint: (pt: THREE.Vector3) => void;
}

const PrebuiltModel: React.FC<PrebuiltModelProps> = ({
  url,
  cutawayMode,
  overlayMode = false,
  shadingMode,
  transform,
  pinMode,
  onPickPoint,
}) => {
  const { scene } = useGLTF(url);
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const originalMatsRef = useRef<Map<string, THREE.Material>>(new Map());

  // Enable WebGL local clipping once
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  // Dynamic ceiling clipping plane (slices roof off cleanly during Dollhouse / Floorplan / Slider)
  const clipPlane = useMemo(() => {
    const maxY = cutawayMode
      ? Math.min(2.02, (transform.cropYMax / 100) * 2.65)
      : (transform.cropYMax / 100) * 2.7;
    return new THREE.Plane(new THREE.Vector3(0, -1, 0), maxY);
  }, [cutawayMode, transform.cropYMax]);

  useEffect(() => {
    if (!scene) return;
    // Calibrated project GLBs in ./models/ are already floor-grounded (Y=0) & room-centered!
    // Apply lightweight center check ONLY for arbitrary third-party uploaded GLBs.
    const isCalibratedAsset = url.includes('/models/') || url.includes('./models/');
    if (!isCalibratedAsset) {
      const box = new THREE.Box3().setFromObject(scene);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const normScale = maxDim > 12 || maxDim < 1.5 ? 4.5 / maxDim : 1.0;
      scene.scale.setScalar(normScale);
      scene.position.set(-center.x * normScale, -box.min.y * normScale, -center.z * normScale);
    } else {
      scene.scale.setScalar(1.0);
      scene.position.set(0, 0, 0);
    }

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const baseMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        if (baseMat && !originalMatsRef.current.has(mesh.uuid)) {
          originalMatsRef.current.set(mesh.uuid, baseMat);
        }

        const orig = originalMatsRef.current.get(mesh.uuid) as THREE.MeshStandardMaterial | undefined;
        const mapTex = orig?.map || null;
        if (mapTex) {
          mapTex.colorSpace = THREE.SRGBColorSpace;
          mapTex.anisotropy = 8;
          mapTex.needsUpdate = true;
        }

        // FrontSide in Dollhouse Cutaway hides outer backshell so you see straight inside!
        // DoubleSide inside Interior/VR Walk ensures zero gaps on room furnishings!
        const renderSide = cutawayMode ? THREE.FrontSide : THREE.DoubleSide;
        const planes = (cutawayMode || transform.cropYMax < 99) ? [clipPlane] : [];

        if (shadingMode === 'wireframe') {
          mesh.material = new THREE.MeshBasicMaterial({
            color: '#00F2FE',
            wireframe: true,
            transparent: overlayMode,
            opacity: overlayMode ? 0.55 : 1.0,
            depthWrite: !overlayMode,
            side: renderSide,
            clippingPlanes: planes,
          });
        } else if (shadingMode === 'photo') {
          // Pure baked photorealistic color without broken polygon lighting creases!
          mesh.material = new THREE.MeshBasicMaterial({
            map: mapTex,
            color: mapTex ? '#ffffff' : '#d4d4d8',
            transparent: overlayMode,
            opacity: overlayMode ? 0.48 : 1.0,
            depthWrite: !overlayMode,
            side: renderSide,
            clippingPlanes: planes,
          });
        } else {
          // Optional studio PBR mode using smooth computed vertex normals
          mesh.material = new THREE.MeshStandardMaterial({
            map: mapTex,
            roughness: 0.9,
            metalness: 0.02,
            transparent: overlayMode,
            opacity: overlayMode ? 0.48 : 1.0,
            depthWrite: !overlayMode,
            side: renderSide,
            clippingPlanes: planes,
          });
        }
      }
    });
  }, [scene, url, cutawayMode, overlayMode, shadingMode, clipPlane, transform.cropYMax]);

  const radX = THREE.MathUtils.degToRad(transform.rotX);
  const radY = THREE.MathUtils.degToRad(transform.rotY);
  const radZ = THREE.MathUtils.degToRad(transform.rotZ);

  return (
    <group
      ref={groupRef}
      rotation={[radX, radY, radZ]}
      scale={[transform.scale, transform.scale, transform.scale]}
      onClick={(e) => {
        if (pinMode) {
          e.stopPropagation();
          onPickPoint(e.point.clone());
        }
      }}
    >
      <primitive object={scene} />
    </group>
  );
};

/* ── 3D Gaussian Splatting Renderer (.ply / .splat via MakeSplat / KIRI / Upload) ── */
const GaussianSplatModel: React.FC<{ url: string; transform: ScanTransform }> = ({ url, transform }) => {
  const groupRef = useRef<THREE.Group>(null);
  const viewerRef = useRef<any>(null);

  useEffect(() => {
    const grp = groupRef.current;
    if (!grp) return;
    let disposed = false;

    const dropIn = new GaussianSplats3D.DropInViewer({
      gpuAcceleratedSort: false,
      integerBasedSort: true,
      halfPrecisionCovariancesOnGPU: true,
      sharedMemoryForWorkers: false,
      sphericalHarmonicsDegree: 2,
      maxScreenSpaceSplatSize: 128,
    });
    viewerRef.current = dropIn;
    grp.add(dropIn);

    const fmt = url.toLowerCase().includes('.splat')
      ? GaussianSplats3D.SceneFormat.Splat
      : GaussianSplats3D.SceneFormat.Ply;

    dropIn
      .addSplatScene(url, {
        format: fmt,
        showLoadingUI: false,
        progressiveLoad: true,
        splatAlphaRemovalThreshold: 5,
      })
      .catch((err: unknown) => {
        console.warn('Gaussian splat scene load error:', err);
      });

    return () => {
      disposed = true;
      if (viewerRef.current) {
        grp.remove(viewerRef.current);
        try {
          viewerRef.current.dispose();
        } catch {}
        viewerRef.current = null;
      }
      void disposed;
    };
  }, [url]);

  return (
    <group
      ref={groupRef}
      rotation={[
        THREE.MathUtils.degToRad(transform.rotX),
        THREE.MathUtils.degToRad(transform.rotY),
        THREE.MathUtils.degToRad(transform.rotZ),
      ]}
      scale={[transform.scale, transform.scale, transform.scale]}
    />
  );
};

/* ── Pure-WebGL Loading Ring (No drei Html DOM portal unmount conflicts) ── */
const LoadingFallback = () => {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 2.2;
      ringRef.current.rotation.x += delta * 1.1;
    }
  });
  return (
    <mesh ref={ringRef} position={[-0.25, 0.9, -0.35]}>
      <torusGeometry args={[0.35, 0.02, 12, 36]} />
      <meshBasicMaterial color="#00F2FE" wireframe />
    </mesh>
  );
};

/* ── Graceful 2D Interactive Blueprint Fallback when WebGL is blocked/lost ── */
const Spatial2DFallback: React.FC<{
  onRetryWebGL: () => void;
  twinDisplayType: 'scan' | 'cad' | 'overlay';
}> = ({ onRetryWebGL, twinDisplayType }) => {
  const { building, selectedPoi, setSelectedPoi, setIsPoiModalOpen, activeRoute } = useAppStore();
  const metrics = useMemo(() => computeSpaceMetrics(building), [building]);
  const pad = 0.45;
  const bMinX = metrics.minX - pad;
  const bSpanX = Math.max(1, metrics.spanX + pad * 2);
  const bMinZ = metrics.minZ - pad;
  const bSpanZ = Math.max(1, metrics.spanZ + pad * 2);
  const toX = (x: number) => ((x - bMinX) / bSpanX) * 410;
  const toY = (z: number) => ((z - bMinZ) / bSpanZ) * 415;

  const roomPoints = metrics.pts.map((p) => `${toX(p.x).toFixed(1)},${toY(p.z).toFixed(1)}`).join(' ');
  const floorRooms = building.floors[0]?.rooms || [];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#070A0F] p-4 pt-16 overflow-hidden">
      <svg
        viewBox="0 0 410 415"
        className="w-full max-w-[440px] max-h-[82%] drop-shadow-[0_0_24px_rgba(0,242,254,0.12)]"
        role="img"
        aria-label="Calibrated space 2D digital twin floorplan"
      >
        <defs>
          <pattern id="bpGrid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(0,242,254,0.08)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="410" height="415" rx="14" fill="#0B0F19" stroke="#1F293D" />
        <rect width="410" height="415" rx="14" fill="url(#bpGrid)" />

        {/* Calibrated Outer Perimeter */}
        <polygon
          points={roomPoints}
          fill={twinDisplayType === 'scan' ? 'rgba(6, 182, 212, 0.08)' : 'rgba(139, 92, 246, 0.1)'}
          stroke="#00F2FE"
          strokeWidth="2.5"
        />

        {/* Dynamic Zone Footprints */}
        {floorRooms.map((rm) => {
          if (!rm.bounds?.length) return null;
          const rxs = rm.bounds.map((p) => toX(p.x));
          const rzs = rm.bounds.map((p) => toY(p.z));
          const poly = rm.bounds.map((p) => `${toX(p.x).toFixed(1)},${toY(p.z).toFixed(1)}`).join(' ');
          const cx = (Math.min(...rxs) + Math.max(...rxs)) * 0.5;
          const cy = (Math.min(...rzs) + Math.max(...rzs)) * 0.5;
          return (
            <g key={rm.id}>
              <polygon
                points={poly}
                fill={`${rm.color_code || '#38BDF8'}22`}
                stroke={rm.color_code || '#38BDF8'}
                strokeDasharray="3 2"
              />
              <text x={cx} y={cy} textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="monospace">
                {rm.name.split(' ').slice(0, 2).join(' ')}
              </text>
            </g>
          );
        })}

        {/* Active A* Route */}
        {activeRoute?.path_coordinates && activeRoute.path_coordinates.length > 1 && (
          <polyline
            points={activeRoute.path_coordinates.map((pt) => `${toX(pt.x)},${toY(pt.z)}`).join(' ')}
            fill="none"
            stroke="#10B981"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Interactive POI Markers */}
        {building.pois.map((poi) => {
          const cx = toX(poi.coordinates.x);
          const cy = toY(poi.coordinates.z);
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
              <circle cx={cx} cy={cy} r={isSel ? 8 : 6} fill={isSel ? '#F43F5E' : '#00F2FE'} stroke="#0B0F19" strokeWidth="2" />
              <rect x={cx - 38} y={cy - 22} width="76" height="14" rx="4" fill="rgba(11,15,25,0.92)" stroke="rgba(0,242,254,0.45)" strokeWidth="0.7" />
              <text x={cx} y={cy - 12.5} textAnchor="middle" fill="#E2E8F0" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                {poi.name.length > 13 ? `${poi.name.slice(0, 12)}..` : poi.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2.5 flex items-center gap-3 text-[11px] font-mono text-slate-400">
        <span>2D Spatial CAD Blueprint Fallback (WebGL context restricted in sandbox)</span>
        <button
          type="button"
          onClick={onRetryWebGL}
          className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 font-bold cursor-pointer"
        >
          Retry 3D WebGL
        </button>
      </div>
    </div>
  );
};

/* ── Telemetry & Smooth Camera Fly-To Controller ── */
interface CameraControllerProps {
  cameraMode: CameraViewMode;
  orbitRef: React.MutableRefObject<any>;
  building: Building;
  onTelemetryUpdate?: (data: { x: number; y: number; z: number; heading: number }) => void;
}

const CameraController: React.FC<CameraControllerProps> = ({ cameraMode, orbitRef, building, onTelemetryUpdate }) => {
  const { camera } = useThree();
  const lastReport = useRef(0);
  const metrics = useMemo(() => computeSpaceMetrics(building), [building]);

  // Snap smoothly when switching camera presets or active building
  useEffect(() => {
    const [sx, sy, sz] = metrics.spawn;
    const [tx, ty, tz] = metrics.target;
    if (cameraMode === 'interior') {
      camera.position.set(sx, sy, sz);
      if (orbitRef.current) {
        orbitRef.current.target.set(tx, ty, tz);
        orbitRef.current.update();
      } else {
        camera.lookAt(tx, ty, tz);
      }
    } else if (cameraMode === 'walk') {
      camera.position.set(sx, 1.48, sz);
      camera.lookAt(tx, 1.1, tz);
    } else if (cameraMode === 'dollhouse') {
      camera.position.set(
        metrics.centerX + metrics.maxSpan * 0.65,
        Math.max(2.9, metrics.maxSpan * 0.85),
        metrics.centerZ + metrics.maxSpan * 0.68
      );
      if (orbitRef.current) {
        orbitRef.current.target.set(metrics.centerX, 0.72, metrics.centerZ);
        orbitRef.current.update();
      } else {
        camera.lookAt(metrics.centerX, 0.72, metrics.centerZ);
      }
    } else if (cameraMode === 'floorplan') {
      camera.position.set(metrics.centerX, Math.max(4.9, metrics.maxSpan * 1.45), metrics.centerZ + 0.01);
      if (orbitRef.current) {
        orbitRef.current.target.set(metrics.centerX, 0.0, metrics.centerZ);
        orbitRef.current.update();
      } else {
        camera.lookAt(metrics.centerX, 0.0, metrics.centerZ);
      }
    }
  }, [cameraMode, building.id, metrics, camera, orbitRef]);

  useFrame((state) => {
    // Adaptive near clipping plane (prevents Z-fighting when orbiting while keeping 0.05m clarity inside room)
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const pCam = camera as THREE.PerspectiveCamera;
      const targetNear =
        cameraMode === 'walk' || cameraMode === 'interior'
          ? 0.05
          : Math.max(0.05, Math.min(0.85, metrics.box3.distanceToPoint(camera.position) * 0.45));
      if (Math.abs(pCam.near - targetNear) > 0.005) {
        pCam.near = targetNear;
        pCam.updateProjectionMatrix();
      }
    }

    const now = state.clock.elapsedTime;
    if (onTelemetryUpdate && now - lastReport.current > 0.12) {
      lastReport.current = now;
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      let heading = Math.atan2(dir.x, -dir.z) * (180 / Math.PI);
      if (heading < 0) heading += 360;
      onTelemetryUpdate({
        x: Math.round(camera.position.x * 100) / 100,
        y: Math.round(camera.position.y * 100) / 100,
        z: Math.round(camera.position.z * 100) / 100,
        heading: Math.round(heading),
      });
    }
  });

  return null;
};

/* ── VR First-Person Walk Controller with Dynamic Space Collision Boundaries ── */
interface VrWalkControlsProps {
  enabled: boolean;
  building: Building;
  touchState: { forward: boolean; backward: boolean; left: boolean; right: boolean };
}

const VrWalkControls: React.FC<VrWalkControlsProps> = ({ enabled, building, touchState }) => {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const isPointerDown = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const metrics = useMemo(() => computeSpaceMetrics(building), [building]);

  useEffect(() => {
    if (!enabled) return;
    euler.current.setFromQuaternion(camera.quaternion, 'YXZ');

    const onDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      keys.current[e.code] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onMouseDown = (e: MouseEvent) => {
      isPointerDown.current = true;
      prevPointer.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => {
      isPointerDown.current = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isPointerDown.current) return;
      const dx = e.clientX - prevPointer.current.x;
      const dy = e.clientY - prevPointer.current.y;
      prevPointer.current = { x: e.clientX, y: e.clientY };

      euler.current.y -= dx * 0.0032;
      euler.current.x = THREE.MathUtils.clamp(euler.current.x - dy * 0.0032, -Math.PI / 2.3, Math.PI / 2.3);
      camera.quaternion.setFromEuler(euler.current);
    };

    const dom = gl.domElement;
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [enabled, camera, gl]);

  useFrame((_, delta) => {
    if (!enabled) return;

    const sprint = keys.current['ShiftLeft'] || keys.current['ShiftRight'];
    const speed = (sprint ? 2.6 : 1.45) * Math.min(delta, 0.05);

    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    const right = new THREE.Vector3().crossVectors(direction, camera.up).normalize();

    const isForward = keys.current['KeyW'] || keys.current['ArrowUp'] || touchState.forward;
    const isBackward = keys.current['KeyS'] || keys.current['ArrowDown'] || touchState.backward;
    const isLeft = keys.current['KeyA'] || keys.current['ArrowLeft'] || touchState.left;
    const isRight = keys.current['KeyD'] || keys.current['ArrowRight'] || touchState.right;

    if (isForward) camera.position.addScaledVector(direction, speed);
    if (isBackward) camera.position.addScaledVector(direction, -speed);
    if (isLeft) camera.position.addScaledVector(right, -speed);
    if (isRight) camera.position.addScaledVector(right, speed);

    // Maintain realistic eye level
    camera.position.y = 1.48;

    if (building.id === 'trityalok_resident_space') {
      const inDoorCorridorZ = camera.position.z < -0.65 && camera.position.z > -1.65;
      const maxX = inDoorCorridorZ ? 1.65 : 0.60;
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -0.55, maxX);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.55, 1.50);
    } else {
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, metrics.minX + 0.28, metrics.maxX - 0.28);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, metrics.minZ + 0.28, metrics.maxZ - 0.28);
    }
  });

  return null;
};

/* ══════════════════════════════════════════════════════
   MAIN SPACE VIEWER COMPONENT
══════════════════════════════════════════════════════ */
interface SpaceViewerProps {
  height?: string;
  compact?: boolean;
}

export const SpaceViewer: React.FC<SpaceViewerProps> = ({ height = '100%', compact = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const poiDomRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  const {
    twinDisplayType,
    setTwinDisplayType,
    activeModelUrl,
    setActiveModelUrl,
    viewMode,
    addCustomPoi,
    building,
    selectedFloorId,
    selectedPoi,
    setSelectedPoi,
    hoveredPoi,
    setHoveredPoi,
    showPoiLabels,
    setIsPoiModalOpen,
    activeRoute,
  } = useAppStore();

  const visiblePois = useMemo(
    () => building.pois.filter((poi) => selectedFloorId === 'all' || poi.floor_id === selectedFloorId),
    [building.pois, selectedFloorId]
  );
  const spaceMetrics = useMemo(() => computeSpaceMetrics(building), [building]);

  const [cameraMode, setCameraMode] = useState<CameraViewMode>('interior');
  const [shadingMode, setShadingMode] = useState<ShadingMode>('photo');
  const [hasScanError, setHasScanError] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [showInspector, setShowInspector] = useState<boolean>(false);
  const [transform, setTransform] = useState<ScanTransform>(DEFAULT_TRANSFORM);

  // Click-to-Pin Custom POI Mode & 3D Metric Tape Measure
  const [pinMode, setPinMode] = useState<boolean>(false);
  const [measureMode, setMeasureMode] = useState<boolean>(false);
  const [measurePoints, setMeasurePoints] = useState<THREE.Vector3[]>([]);
  const [pendingPinCoords, setPendingPinCoords] = useState<{ x: number; y: number; z: number } | null>(null);
  const [newPoiName, setNewPoiName] = useState<string>('');
  const [newPoiCategory, setNewPoiCategory] = useState<POICategory>('Study Area');

  // Telemetry & Touch D-Pad
  const [telemetry, setTelemetry] = useState({ x: 0.35, y: 1.48, z: 0.72, heading: 325 });
  const [touchState, setTouchState] = useState({ forward: false, backward: false, left: false, right: false });

  useEffect(() => {
    setHasScanError(false);
  }, [activeModelUrl]);

  // Sync store 2D Floorplan viewMode into cameraMode
  useEffect(() => {
    if (viewMode === 'floorplan') {
      setCameraMode('floorplan');
    } else if (cameraMode === 'floorplan') {
      setCameraMode('interior');
    }
  }, [viewMode]);

  const resolvedModelUrl = useMemo(() => {
    if (activeModelUrl.startsWith('/api/')) {
      return `${BACKEND_URL}${activeModelUrl}`;
    }
    if (activeModelUrl.startsWith('/models/')) {
      return `.${activeModelUrl}`;
    }
    return activeModelUrl;
  }, [activeModelUrl]);

  const isGaussianSplat = useMemo(() => {
    const u = resolvedModelUrl.toLowerCase();
    return u.includes('.ply') || u.includes('.splat');
  }, [resolvedModelUrl]);

  const isCutaway = cameraMode === 'dollhouse' || cameraMode === 'floorplan';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    // Keep extension hint in fragment/name if needed or pass clean url with type check
    const taggedUrl = file.name.toLowerCase().endsWith('.ply')
      ? `${url}#.ply`
      : file.name.toLowerCase().endsWith('.splat')
      ? `${url}#.splat`
      : url;
    setActiveModelUrl(taggedUrl);
    setTwinDisplayType('scan');
    setHasScanError(false);
  };

  const resetCamera = useCallback(() => {
    setCameraMode((prev) => (prev === 'interior' ? 'dollhouse' : 'interior'));
    setTimeout(() => setCameraMode('interior'), 20);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const measureDistanceMeters = useMemo(() => {
    if (measurePoints.length < 2) return null;
    return measurePoints[0].distanceTo(measurePoints[1]);
  }, [measurePoints]);

  const handlePickPoint = useCallback(
    (pt: THREE.Vector3) => {
      if (measureMode) {
        setMeasurePoints((prev) => (prev.length >= 2 ? [pt.clone()] : [...prev, pt.clone()]));
        return;
      }
      setPendingPinCoords({
        x: Math.round(pt.x * 100) / 100,
        y: Math.round(Math.max(0.08, pt.y) * 100) / 100,
        z: Math.round(pt.z * 100) / 100,
      });
      setPinMode(false);
    },
    [measureMode]
  );

  const handleSaveCustomPoi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPinCoords || !newPoiName.trim()) return;
    const newPoi = {
      id: `poi_custom_${Date.now()}`,
      name: newPoiName.trim(),
      category: newPoiCategory,
      floor_id: 1,
      room_number: `Pin-${building.pois.length + 1}`,
      coordinates: pendingPinCoords,
      description: `User-pinned spatial landmark at (${pendingPinCoords.x}m, ${pendingPinCoords.y}m, ${pendingPinCoords.z}m).`,
      accessibility: true,
      opening_hours: '24/7 Access',
      current_status: 'Open' as const,
      related_facilities: ['Custom Marker', 'NavMesh Linked'],
      tags: [newPoiName.trim().toLowerCase(), 'custom', 'pinned'],
    };
    addCustomPoi(newPoi);
    await createPoiOnBackend(newPoi, building.id);
    setPendingPinCoords(null);
    setNewPoiName('');
  };

  const headingDirection = useMemo(() => {
    const h = telemetry.heading;
    if (h >= 337.5 || h < 22.5) return 'N';
    if (h >= 22.5 && h < 67.5) return 'NE';
    if (h >= 67.5 && h < 112.5) return 'E';
    if (h >= 112.5 && h < 157.5) return 'SE';
    if (h >= 157.5 && h < 202.5) return 'S';
    if (h >= 202.5 && h < 247.5) return 'SW';
    if (h >= 247.5 && h < 292.5) return 'W';
    return 'NW';
  }, [telemetry.heading]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[#070A0F] border border-[#1F293D] rounded-2xl shadow-2xl"
      style={{
        height,
        backgroundImage:
          'linear-gradient(to right, rgba(0, 242, 254, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 242, 254, 0.03) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".glb,.gltf,.ply,.splat"
        className="hidden"
      />

      {webglError ? (
        <Spatial2DFallback
          twinDisplayType={twinDisplayType}
          onRetryWebGL={() => setWebglError(false)}
        />
      ) : (
        <ModelErrorBoundary
          key="webgl-canvas-boundary"
          fallback={
            <Spatial2DFallback
              twinDisplayType={twinDisplayType}
              onRetryWebGL={() => setWebglError(false)}
            />
          }
          onError={() => setWebglError(true)}
        >
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [0.35, 1.48, 0.72], fov: 68, near: 0.05, far: 100 }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'default',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
              localClippingEnabled: true,
            }}
            onCreated={({ gl }) => {
              gl.setClearColor('#070A0F', 1);
              gl.domElement.addEventListener(
                'webglcontextlost',
                (event) => {
                  event.preventDefault();
                  setWebglError(true);
                },
                false
              );
            }}
            className="w-full h-full"
          >
            <ambientLight intensity={1.05} color="#FFFFFF" />
            <hemisphereLight args={['#F8FAFC', '#1E293B', 0.85]} />
            <directionalLight position={[2.0, 3.2, -1.8]} intensity={1.25} color="#F8FAFC" castShadow />
            <pointLight position={[-0.25, 2.4, -0.1]} intensity={0.95} color="#FFFBEB" distance={6} />

            <CameraController cameraMode={cameraMode} orbitRef={orbitRef} building={building} onTelemetryUpdate={setTelemetry} />

            {cameraMode === 'walk' ? (
              <VrWalkControls enabled={true} building={building} touchState={touchState} />
            ) : (
              <OrbitControls
                ref={orbitRef}
                enableDamping
                dampingFactor={0.08}
                minDistance={cameraMode === 'interior' ? 0.1 : 1.0}
                maxDistance={cameraMode === 'interior' ? Math.max(2.4, spaceMetrics.maxSpan * 0.65) : Math.max(7.5, spaceMetrics.maxSpan * 2.4)}
                maxPolarAngle={cameraMode === 'floorplan' ? 0.15 : Math.PI * 0.85}
                target={[spaceMetrics.target[0], spaceMetrics.target[1], spaceMetrics.target[2]]}
              />
            )}

            {/* Ground Reference Grid aligned cleanly at floor plane Y = -0.02 */}
            <gridHelper
              args={[Math.max(6, Math.ceil(spaceMetrics.maxSpan + 4)), Math.max(16, Math.ceil((spaceMetrics.maxSpan + 4) * 2)), '#00C8FF', '#1E293B']}
              position={[spaceMetrics.centerX, -0.02, spaceMetrics.centerZ]}
            />

            {/* Dual / Overlay Engine Switch: Real 3D Scan, 1:1 Overlay Compare, Simulation CAD */}
            <ModelErrorBoundary
              key={resolvedModelUrl}
              fallback={<RoomDigitalTwinMesh cutawayMode={isCutaway} />}
              onError={() => {
                setHasScanError(true);
                setTwinDisplayType('cad');
              }}
            >
              <Suspense fallback={<LoadingFallback />}>
                {(twinDisplayType === 'scan' || twinDisplayType === 'overlay') && !hasScanError && (
                  isGaussianSplat ? (
                    <GaussianSplatModel url={resolvedModelUrl} transform={transform} />
                  ) : (
                    <PrebuiltModel
                      url={resolvedModelUrl}
                      cutawayMode={isCutaway}
                      overlayMode={twinDisplayType === 'overlay'}
                      shadingMode={shadingMode}
                      transform={transform}
                      pinMode={pinMode || measureMode}
                      onPickPoint={handlePickPoint}
                    />
                  )
                )}

                {(twinDisplayType === 'cad' || twinDisplayType === 'overlay' || hasScanError) && (
                  <group
                    onClick={(e) => {
                      if (pinMode || measureMode) {
                        e.stopPropagation();
                        handlePickPoint(e.point.clone());
                      }
                    }}
                  >
                    <RoomDigitalTwinMesh cutawayMode={isCutaway} />
                  </group>
                )}
              </Suspense>
            </ModelErrorBoundary>

            {/* 3D Metric Tape Measure Endpoints & Wire */}
            {measurePoints.map((pt, i) => (
              <mesh key={i} position={[pt.x, pt.y, pt.z]}>
                <sphereGeometry args={[0.032, 16, 16]} />
                <meshBasicMaterial color="#10B981" />
              </mesh>
            ))}
            {measurePoints.length === 2 && (
              <Line
                points={[
                  [measurePoints[0].x, measurePoints[0].y, measurePoints[0].z],
                  [measurePoints[1].x, measurePoints[1].y, measurePoints[1].z],
                ]}
                color="#10B981"
                lineWidth={3}
              />
            )}

            {/* Round 2 Shared Spatial Layers across BOTH Views */}
            <SpatialOverlays3D />
            <PoiMarkers poiDomRefs={poiDomRefs} />
            <NavigationPath3D />
            <AnimatedAvatar />
          </Canvas>
        </ModelErrorBoundary>
      )}

      {/* Screen-Space Projected POI Pills (Pure React DOM — Zero portal unmount errors) */}
      {!webglError && showPoiLabels && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {visiblePois.map((poi) => {
            const isSel = selectedPoi?.id === poi.id;
            const isHov = hoveredPoi?.id === poi.id;
            const color = CATEGORY_COLORS[poi.category] || '#00F2FE';
            return (
              <button
                key={poi.id}
                type="button"
                ref={(el) => {
                  if (el) poiDomRefs.current.set(poi.id, el);
                  else poiDomRefs.current.delete(poi.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPoi(poi);
                }}
                onMouseEnter={() => setHoveredPoi(poi)}
                onMouseLeave={() => setHoveredPoi(null)}
                style={{ display: 'none', top: 0, left: 0 }}
                className={`pointer-events-auto absolute cursor-pointer px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap backdrop-blur-md transition-colors duration-150 border items-center gap-1 select-none shadow-md ${
                  isSel
                    ? 'bg-cyan-400 text-slate-950 border-white font-bold shadow-cyan-500/50 z-20'
                    : isHov
                    ? 'bg-slate-900/95 text-cyan-300 border-cyan-400 z-10'
                    : 'bg-[#070A0F]/85 text-slate-100 border-white/20 hover:border-cyan-400'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span>{poi.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          SINGLE UNIFIED TOP HUD (Zero overlap across Desktop & Narrow)
         ══════════════════════════════════════════════════════════════ */}
      <div className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* LEFT CLUSTER: Real 3D Scan vs Simulation Twin + Live Position Telemetry */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-1 bg-[#0B0F19]/92 backdrop-blur-xl p-1 rounded-xl border border-[#1F293D] shadow-xl">
            <button
              type="button"
              onClick={() => setTwinDisplayType('scan')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                twinDisplayType === 'scan'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-glow'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Real 3D Scan</span>
            </button>

            <button
              type="button"
              onClick={() => setTwinDisplayType('overlay')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                twinDisplayType === 'overlay'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 text-white shadow-emerald-glow'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Superimpose Real 3D Scan over CAD Digital Twin for 1:1 metric verification"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>1:1 Overlay</span>
            </button>

            <button
              type="button"
              onClick={() => setTwinDisplayType('cad')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                twinDisplayType === 'cad'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-purple-glow'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>Simulation Twin</span>
            </button>
          </div>

          {!compact && (
            <div className="hidden xl:flex items-center gap-2 bg-[#0B0F19]/90 backdrop-blur-xl px-2.5 py-1.5 rounded-xl border border-[#1F293D] text-[10px] font-mono text-slate-300 shadow-lg">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-400 font-bold">{headingDirection} {telemetry.heading}°</span>
              <span className="text-slate-600">|</span>
              <span>[{telemetry.x}, {telemetry.y}, {telemetry.z}]</span>
            </div>
          )}
        </div>

        {/* RIGHT CLUSTER: Camera Perspective Presets & Tools */}
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
          {/* Camera Perspective Switcher */}
          <div className="flex items-center gap-1 bg-[#0B0F19]/92 backdrop-blur-xl p-1 rounded-xl border border-[#1F293D] shadow-xl">
            <button
              type="button"
              onClick={() => setCameraMode('interior')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                cameraMode === 'interior'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Inside-room VR Orbit perspective"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Interior</span>
            </button>

            <button
              type="button"
              onClick={() => setCameraMode(cameraMode === 'walk' ? 'interior' : 'walk')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                cameraMode === 'walk'
                  ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-emerald-glow'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="First-person WASD + Mouse look walkthrough"
            >
              {cameraMode === 'walk' ? <Glasses className="w-3.5 h-3.5" /> : <Footprints className="w-3.5 h-3.5" />}
              <span>VR Walk</span>
            </button>

            <button
              type="button"
              onClick={() => setCameraMode('dollhouse')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                cameraMode === 'dollhouse'
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/50'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Cutaway Dollhouse top-down overview"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Dollhouse</span>
            </button>
          </div>

          {/* Interactive Actions */}
          {!compact && (
            <>
              <button
                type="button"
                onClick={() => {
                  const next = !measureMode;
                  setMeasureMode(next);
                  setPinMode(false);
                  if (!next) setMeasurePoints([]);
                }}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer shadow-xl ${
                  measureMode
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : 'bg-[#0B0F19]/92 text-slate-300 border-[#1F293D] hover:text-emerald-300 hover:border-emerald-500/50'
                }`}
                title="Measure metric 3D distance between any 2 points"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {measureDistanceMeters !== null
                    ? `${measureDistanceMeters.toFixed(2)}m`
                    : measureMode
                    ? `Pick ${2 - measurePoints.length} pt`
                    : 'Measure'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPinMode(!pinMode);
                  setMeasureMode(false);
                  setPendingPinCoords(null);
                }}
                className={`flex items-center gap-1 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer shadow-xl ${
                  pinMode
                    ? 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse'
                    : 'bg-[#0B0F19]/92 text-slate-300 border-[#1F293D] hover:text-amber-300 hover:border-amber-500/50'
                }`}
                title="Click anywhere in 3D space to pin a custom POI"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{pinMode ? 'Click 3D Point...' : '+ Pin POI'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowInspector(!showInspector)}
            className={`p-2 rounded-xl border backdrop-blur-xl transition-all shadow-xl cursor-pointer ${
              showInspector
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'bg-[#0B0F19]/92 border-[#1F293D] text-slate-400 hover:text-white'
            }`}
            title="3D Section Crop, Shading & Alignment Inspector"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={resetCamera}
            className="p-2 rounded-xl bg-[#0B0F19]/92 backdrop-blur-xl border border-[#1F293D] text-slate-400 hover:text-white hover:border-cyan-500/50 transition-all shadow-xl cursor-pointer"
            title="Reset Camera Inside Room"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl bg-[#0B0F19]/92 backdrop-blur-xl border border-[#1F293D] text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50 transition-all shadow-xl cursor-pointer"
            title="Load Custom GLB / PLY / SPLAT"
          >
            <Upload className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-[#0B0F19]/92 backdrop-blur-xl border border-[#1F293D] text-slate-400 hover:text-white hover:border-cyan-500/50 transition-all shadow-xl cursor-pointer"
            title="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── COLLAPSIBLE 3D INSPECTOR DRAWER (Shading / Section Box / Align) ── */}
      {showInspector && (
        <div className="absolute top-16 right-3 z-20 w-68 bg-[#0B0F19]/95 backdrop-blur-2xl border border-cyan-500/40 rounded-2xl p-4 shadow-2xl space-y-3.5 text-xs">
          <div className="flex items-center justify-between border-b border-[#1F293D] pb-2">
            <span className="font-mono font-bold text-cyan-400">3D VIEWPORT INSPECTOR</span>
            <button
              type="button"
              onClick={() => setShowInspector(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Material / Shading Selector */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Surface Shading</span>
            <div className="grid grid-cols-3 gap-1">
              {(['photo', 'pbr', 'wireframe'] as ShadingMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setShadingMode(m)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer border ${
                    shadingMode === m
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                      : 'bg-[#111827] text-slate-400 border-[#1F293D] hover:text-white'
                  }`}
                >
                  {m === 'photo' ? 'Photo' : m === 'pbr' ? 'Studio' : 'Wire'}
                </button>
              ))}
            </div>
          </div>

          {/* Section Box Ceiling Crop Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-[10px]">
              <span className="text-slate-400 font-bold">CEILING SECTION CROP</span>
              <span className="text-cyan-300 font-bold">{transform.cropYMax}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={100}
              value={transform.cropYMax}
              onChange={(e) => setTransform((t) => ({ ...t, cropYMax: Number(e.target.value) }))}
              className="w-full h-1.5 bg-slate-800 rounded-lg accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Quick 90 deg Yaw Rotation */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Rotate Scan (Y Axis)</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setTransform((t) => ({ ...t, rotY: t.rotY - 90 }))}
                className="flex-1 py-1.5 rounded-lg bg-[#111827] border border-[#1F293D] hover:border-cyan-500/50 text-slate-200 font-mono text-[11px] cursor-pointer"
              >
                -90°
              </button>
              <button
                type="button"
                onClick={() => setTransform((t) => ({ ...t, rotY: t.rotY + 90 }))}
                className="flex-1 py-1.5 rounded-lg bg-[#111827] border border-[#1F293D] hover:border-cyan-500/50 text-slate-200 font-mono text-[11px] cursor-pointer"
              >
                +90°
              </button>
              <button
                type="button"
                onClick={() => setTransform(DEFAULT_TRANSFORM)}
                className="flex-1 py-1.5 rounded-lg bg-[#111827] border border-[#1F293D] hover:border-amber-500/50 text-amber-300 font-mono text-[11px] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CUSTOM POI PIN POPUP FORM ── */}
      {pendingPinCoords && (
        <form
          onSubmit={handleSaveCustomPoi}
          className="absolute bottom-14 left-1/2 -translate-x-1/2 z-30 w-80 bg-[#0B0F19]/95 backdrop-blur-2xl border border-amber-400/60 rounded-2xl p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              PIN CUSTOM 3D POI
            </span>
            <button
              type="button"
              onClick={() => setPendingPinCoords(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[10px] font-mono text-slate-400">
            Coordinates: ({pendingPinCoords.x}m, {pendingPinCoords.y}m, {pendingPinCoords.z}m)
          </div>
          <input
            type="text"
            autoFocus
            value={newPoiName}
            onChange={(e) => setNewPoiName(e.target.value)}
            placeholder="Label name (e.g. Side Lamp, Bookshelf)"
            className="w-full px-3 py-2 rounded-xl bg-[#111827] border border-[#1F293D] text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <select
            value={newPoiCategory}
            onChange={(e) => setNewPoiCategory(e.target.value as POICategory)}
            className="w-full px-3 py-2 rounded-xl bg-[#111827] border border-[#1F293D] text-xs text-slate-200 focus:outline-none"
          >
            <option value="Study Area">Study Area / Desk Item</option>
            <option value="Faculty Room">Rest / Seating Zone</option>
            <option value="Reception">Storage / Furniture</option>
            <option value="Entrance">Entry / Portal</option>
          </select>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save & Index into A* NavMesh</span>
          </button>
        </form>
      )}

      {/* ── VR WALK MODE GUIDE & MOBILE TOUCH D-PAD ── */}
      {cameraMode === 'walk' && (
        <div className="absolute bottom-[106px] sm:bottom-[110px] inset-x-0 flex flex-col items-center gap-2 z-20 pointer-events-none">
          <div className="bg-[#0B0F19]/92 backdrop-blur-xl border border-emerald-500/50 px-3.5 py-1.5 rounded-full shadow-2xl flex items-center gap-2 text-[11px] pointer-events-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-mono text-emerald-300 font-bold">VR Roam:</span>
            <span className="text-slate-300 font-mono">
              Drag to Look • <kbd className="px-1 rounded bg-white/10 text-white">WASD</kbd> Walk • <kbd className="px-1 rounded bg-white/10 text-white">Shift</kbd> Sprint
            </span>
          </div>

          <div className="sm:hidden flex flex-col items-center gap-1 bg-[#0B0F19]/90 p-2 rounded-2xl border border-[#1F293D] pointer-events-auto">
            <button
              type="button"
              onMouseDown={() => setTouchState((s) => ({ ...s, forward: true }))}
              onMouseUp={() => setTouchState((s) => ({ ...s, forward: false }))}
              onTouchStart={() => setTouchState((s) => ({ ...s, forward: true }))}
              onTouchEnd={() => setTouchState((s) => ({ ...s, forward: false }))}
              className="p-2 rounded-xl bg-white/5 active:bg-cyan-500/30 text-white"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onMouseDown={() => setTouchState((s) => ({ ...s, left: true }))}
                onMouseUp={() => setTouchState((s) => ({ ...s, left: false }))}
                onTouchStart={() => setTouchState((s) => ({ ...s, left: true }))}
                onTouchEnd={() => setTouchState((s) => ({ ...s, left: false }))}
                className="p-2 rounded-xl bg-white/5 active:bg-cyan-500/30 text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={() => setTouchState((s) => ({ ...s, backward: true }))}
                onMouseUp={() => setTouchState((s) => ({ ...s, backward: false }))}
                onTouchStart={() => setTouchState((s) => ({ ...s, backward: true }))}
                onTouchEnd={() => setTouchState((s) => ({ ...s, backward: false }))}
                className="p-2 rounded-xl bg-white/5 active:bg-cyan-500/30 text-white"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={() => setTouchState((s) => ({ ...s, right: true }))}
                onMouseUp={() => setTouchState((s) => ({ ...s, right: false }))}
                onTouchStart={() => setTouchState((s) => ({ ...s, right: true }))}
                onTouchEnd={() => setTouchState((s) => ({ ...s, right: false }))}
                className="p-2 rounded-xl bg-white/5 active:bg-cyan-500/30 text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── LIVE 2D SPATIAL RADAR MINIMAP (Round 1 Feedback #6) ── */}
      {!compact && !webglError && (
        <div className="absolute bottom-3 right-3 z-20 pointer-events-auto hidden md:block">
          <LivePositionMinimap telemetry={telemetry} />
        </div>
      )}

      {/* ── ACTIVE TAPE MEASURE READOUT BANNER ── */}
      {!compact && measureMode && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-[#0B0F19]/95 backdrop-blur-xl border border-emerald-500/50 px-3.5 py-1.5 rounded-full shadow-2xl flex items-center gap-2.5 text-[11px] font-mono pointer-events-auto">
          <Ruler className="w-3.5 h-3.5 text-emerald-400" />
          {measureDistanceMeters !== null ? (
            <span className="text-emerald-300 font-bold">
              Measured: {measureDistanceMeters.toFixed(3)} m ({Math.round(measureDistanceMeters * 100)} cm)
            </span>
          ) : (
            <span className="text-slate-300">
              Click {2 - measurePoints.length} point{2 - measurePoints.length > 1 ? 's' : ''} on 3D mesh to measure metric span
            </span>
          )}
          {measurePoints.length > 0 && (
            <button
              type="button"
              onClick={() => setMeasurePoints([])}
              className="text-slate-400 hover:text-white underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {/* POI Modal when clicked */}
      <PoiDetailModal />
    </div>
  );
};
