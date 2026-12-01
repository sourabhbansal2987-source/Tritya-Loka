import { create } from 'zustand';
import {
  Building,
  Floor,
  POI,
  Room,
  Obstacle,
  RouteResponse,
  ReconstructionJob,
  ViewMode
} from '../types';
import { SAMPLE_BUILDING_DATA, HOME_APARTMENT_DATA } from '../data/sampleBuildingData';
import { calculateAStarRoute } from '../services/pathfinding';
import { toggleObstacleOnBackend } from '../services/api';

export type MainSection =
  | 'dashboard'
  | 'twin'
  | 'navigation'
  | 'explore'
  | 'assistant'
  | 'intelligence'
  | 'scan';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'nexus';
  text: string;
  timestamp: string;
  suggestedRoute?: RouteResponse;
  poiId?: string;
}

interface AppState {
  // Navigation & section
  activeSection: MainSection;
  setActiveSection: (section: MainSection) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Building & floor
  building: Building;
  setBuilding: (building: Building) => void;
  selectedFloorId: number | 'all';
  setSelectedFloorId: (floorId: number | 'all') => void;

  // View & 3D viewport settings
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  twinDisplayType: 'scan' | 'cad' | 'overlay';
  setTwinDisplayType: (type: 'scan' | 'cad' | 'overlay') => void;
  activeModelUrl: string;
  setActiveModelUrl: (url: string) => void;
  controlsMode: 'orbit' | 'firstPerson';
  setControlsMode: (mode: 'orbit' | 'firstPerson') => void;
  lightingMode: 'cyber' | 'daylight' | 'cad';
  setLightingMode: (mode: 'cyber' | 'daylight' | 'cad') => void;

  // Layer toggles
  showPoiLabels: boolean;
  setShowPoiLabels: (show: boolean) => void;
  showNavigationPath: boolean;
  setShowNavigationPath: (show: boolean) => void;
  showObstacles: boolean;
  setShowObstacles: (show: boolean) => void;
  showWalkableMesh: boolean;
  setShowWalkableMesh: (show: boolean) => void;
  showObstacleHeatmap: boolean;
  setShowObstacleHeatmap: (show: boolean) => void;
  showScannerCoverage: boolean;
  setShowScannerCoverage: (show: boolean) => void;

  // Selection
  selectedPoi: POI | null;
  setSelectedPoi: (poi: POI | null) => void;
  hoveredPoi: POI | null;
  setHoveredPoi: (poi: POI | null) => void;
  selectedRoom: Room | null;
  setSelectedRoom: (room: Room | null) => void;

  // Navigation Planner & A* Route
  startNodeId: string;
  setStartNodeId: (nodeId: string) => void;
  destinationPoiId: string | null;
  setDestinationPoiId: (poiId: string | null) => void;
  destinationNodeId: string | null;
  setDestinationNodeId: (nodeId: string | null) => void;
  accessibleOnly: boolean;
  setAccessibleOnly: (val: boolean) => void;
  avoidStairs: boolean;
  setAvoidStairs: (val: boolean) => void;
  activeRoute: RouteResponse | null;
  setActiveRoute: (route: RouteResponse | null) => void;
  calculateCurrentRoute: () => void;

  // Animated Route Navigation
  isNavigating: boolean;
  setIsNavigating: (val: boolean) => void;
  currentStepIndex: number;
  setCurrentStepIndex: (index: number) => void;
  animationProgress: number; // 0 to 1
  setAnimationProgress: (p: number) => void;
  isPlayingAnimation: boolean;
  setIsPlayingAnimation: (val: boolean) => void;

  // Obstacle & POI management
  toggleObstacle: (obstacleId: string) => void;
  addCustomPoi: (poi: POI) => void;

  // Reconstruction pipeline state
  jobs: ReconstructionJob[];
  activeJob: ReconstructionJob | null;
  setActiveJob: (job: ReconstructionJob | null) => void;
  upsertJob: (job: ReconstructionJob) => void;
  startReconstructionJob: (
    name: string,
    type: 'video' | 'images' | 'sample',
    fileCount: number,
    customSizeMb?: number,
    previewUrl?: string
  ) => void;

  // AI Assistant Chat
  chatMessages: ChatMessage[];
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  isAiThinking: boolean;
  setIsAiThinking: (val: boolean) => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (val: boolean) => void;

  // Global Modals & Drawers
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  isPoiModalOpen: boolean;
  setIsPoiModalOpen: (open: boolean) => void;
  isObstacleModalOpen: boolean;
  setIsObstacleModalOpen: (open: boolean) => void;
  isArModalOpen: boolean;
  setIsArModalOpen: (open: boolean) => void;
  isLiveDemoModalOpen: boolean;
  setIsLiveDemoModalOpen: (open: boolean) => void;
  isTechSpecsOpen: boolean;
  setIsTechSpecsOpen: (open: boolean) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string | 'All';
  setSelectedCategory: (cat: string | 'All') => void;
}

const deriveBuildingDefaults = (b: Building) => {
  const firstFloor = b.floors[0]?.id ?? 1;
  const walkableNodes = b.nodes.filter(n => n.walkable);
  const firstNode = walkableNodes[0]?.id ?? b.nodes[0]?.id ?? '';
  const defaultDestPoi = b.pois[1]?.id ?? b.pois[0]?.id ?? null;
  const destNode =
    b.nodes.find(n => n.poi_id === defaultDestPoi)?.id ??
    (walkableNodes[1]?.id ?? null);
  return {
    building: b,
    activeModelUrl: b.model_url || './models/trityalok_scan_clean.glb',
    twinDisplayType: 'scan' as const,
    selectedFloorId: firstFloor,
    startNodeId: firstNode,
    destinationPoiId: defaultDestPoi,
    destinationNodeId: destNode,
  };
};

const INITIAL_DEFAULTS = deriveBuildingDefaults(HOME_APARTMENT_DATA);

export const useAppStore = create<AppState>((set, get) => ({
  activeSection: 'dashboard',
  setActiveSection: (section) => set({ activeSection: section }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  ...INITIAL_DEFAULTS,
  setBuilding: (newBuilding) => {
    set({
      ...deriveBuildingDefaults(newBuilding),
      selectedPoi: null,
      selectedRoom: null,
      activeRoute: null,
      isNavigating: false,
    });
  },
  setSelectedFloorId: (floorId) => set({ selectedFloorId: floorId }),

  viewMode: 'explore',
  setViewMode: (mode) => set({ viewMode: mode }),
  setTwinDisplayType: (type) => set({ twinDisplayType: type }),
  setActiveModelUrl: (url) => set({ activeModelUrl: url }),
  controlsMode: 'orbit',
  setControlsMode: (mode) => set({ controlsMode: mode }),
  lightingMode: 'cyber',
  setLightingMode: (mode) => set({ lightingMode: mode }),

  showPoiLabels: true,
  setShowPoiLabels: (show) => set({ showPoiLabels: show }),
  showNavigationPath: true,
  setShowNavigationPath: (show) => set({ showNavigationPath: show }),
  showObstacles: true,
  setShowObstacles: (show) => set({ showObstacles: show }),
  showWalkableMesh: false,
  setShowWalkableMesh: (show) => set({ showWalkableMesh: show }),
  showObstacleHeatmap: false,
  setShowObstacleHeatmap: (show) => set({ showObstacleHeatmap: show }),
  showScannerCoverage: false,
  setShowScannerCoverage: (show) => set({ showScannerCoverage: show }),

  selectedPoi: null,
  setSelectedPoi: (poi) => set({ selectedPoi: poi, isPoiModalOpen: !!poi }),
  hoveredPoi: null,
  setHoveredPoi: (poi) => set({ hoveredPoi: poi }),
  selectedRoom: null,
  setSelectedRoom: (room) => set({ selectedRoom: room }),

  startNodeId: INITIAL_DEFAULTS.startNodeId,
  setStartNodeId: (nodeId) => set({ startNodeId: nodeId }),
  destinationPoiId: INITIAL_DEFAULTS.destinationPoiId,
  setDestinationPoiId: (poiId) => {
    const { building } = get();
    const node = building.nodes.find(n => n.poi_id === poiId);
    set({
      destinationPoiId: poiId,
      destinationNodeId: node ? node.id : null,
    });
  },
  destinationNodeId: INITIAL_DEFAULTS.destinationNodeId,
  setDestinationNodeId: (nodeId) => set({ destinationNodeId: nodeId }),
  accessibleOnly: false,
  setAccessibleOnly: (val) => set({ accessibleOnly: val }),
  avoidStairs: false,
  setAvoidStairs: (val) => set({ avoidStairs: val }),
  activeRoute: null,
  setActiveRoute: (route) => set({ activeRoute: route }),

  calculateCurrentRoute: () => {
    const { building, startNodeId, destinationNodeId, destinationPoiId, accessibleOnly, avoidStairs } = get();
    let targetNodeId = destinationNodeId;
    if (!targetNodeId && destinationPoiId) {
      const node = building.nodes.find(n => n.poi_id === destinationPoiId);
      if (node) targetNodeId = node.id;
    }
    if (!startNodeId || !targetNodeId) return;

    const route = calculateAStarRoute(building, startNodeId, targetNodeId, {
      accessibleOnly,
      avoidStairs,
    });

    set({
      activeRoute: route,
      currentStepIndex: 0,
      animationProgress: 0,
      isPlayingAnimation: false,
    });
  },

  isNavigating: false,
  setIsNavigating: (val) => set({ isNavigating: val }),
  currentStepIndex: 0,
  setCurrentStepIndex: (index) => set({ currentStepIndex: index }),
  animationProgress: 0,
  setAnimationProgress: (p) => set({ animationProgress: p }),
  isPlayingAnimation: false,
  setIsPlayingAnimation: (val) => set({ isPlayingAnimation: val }),

  toggleObstacle: (obstacleId) => {
    const { building } = get();
    const updatedObstacles = building.obstacles.map(obs => {
      if (obs.id === obstacleId) {
        return { ...obs, active: !obs.active };
      }
      return obs;
    });

    const updatedBuilding = {
      ...building,
      obstacles: updatedObstacles,
    };

    set({ building: updatedBuilding });
    void toggleObstacleOnBackend(obstacleId, building.id);

    // Recalculate route if one was active
    const { activeRoute } = get();
    if (activeRoute && activeRoute.success) {
      get().calculateCurrentRoute();
    }
  },

  addCustomPoi: (poi) => {
    const { building } = get();
    const newNodeId = `node_${poi.id}`;
    // Connect new POI node to nearest existing walkable node
    const walkableNodes = building.nodes.filter(n => n.walkable);
    let nearest = walkableNodes[0];
    let minDist = Infinity;
    for (const wn of walkableNodes) {
      const dx = wn.coordinates.x - poi.coordinates.x;
      const dy = wn.coordinates.y - poi.coordinates.y;
      const dz = wn.coordinates.z - poi.coordinates.z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < minDist) {
        minDist = d;
        nearest = wn;
      }
    }

    const newNode = {
      id: newNodeId,
      name: `${poi.name} Access Node`,
      floor_id: poi.floor_id,
      coordinates: { x: poi.coordinates.x, y: 0.12, z: poi.coordinates.z },
      is_poi: true,
      poi_id: poi.id,
      is_transit: false,
      walkable: true,
    };

    const newEdge = nearest
      ? {
          id: `edge_${poi.id}`,
          source_node_id: nearest.id,
          target_node_id: newNodeId,
          distance: Math.max(0.2, Math.round(minDist * 100) / 100),
          direction: 'both' as const,
          floor_id: poi.floor_id,
          is_accessible: true,
          is_blocked: false,
        }
      : null;

    set({
      building: {
        ...building,
        pois: [...building.pois, poi],
        nodes: [...building.nodes, newNode],
        edges: newEdge ? [...building.edges, newEdge] : building.edges,
      },
      selectedPoi: poi,
    });
  },

  jobs: [
    {
      id: "scan_resident_01",
      name: "TrityaLok 3D Scanned Room (Calibrated SOP Scan)",
      capture_type: "video",
      file_count: 240,
      total_size_mb: 26.5,
      status: "completed",
      progress_percentage: 100,
      current_stage: "Digital Twin Published (Cleaned Mesh & Calibrated Bounds)",
      elapsed_seconds: 145.0,
      estimated_remaining_seconds: 0,
      created_at: "2026-11-28 12:00:00",
      logs: [
        "[00:00] Ingesting indoor smartphone video capture (Resident Room)",
        "[00:30] Keyframe extraction completed: 240 sharp keyframes filtered",
        "[00:55] Camera intrinsics & optical distortion calibrated (COLMAP SfM)",
        "[01:20] Dense 3D tie points generated & surface Poisson mesh reconstructed",
        "[01:55] Stripped 3,459 floating outlier shards & aligned metric floor plane (Y=0)",
        "[02:25] 2K sRGB PBR textures preserved with metric calibration",
        "[02:40] Digital Twin published with 6 spatial POIs & A* walkable nav-mesh"
      ],
      output_model_url: "./models/trityalok_scan_clean.glb",
      point_cloud_count: 480000,
      mesh_vertex_count: 123163,
      gaussian_splat_count: 350000,
    }
  ],
  activeJob: null,
  setActiveJob: (job) => set({ activeJob: job }),
  upsertJob: (job) => set((state) => {
    const exists = state.jobs.some((j) => j.id === job.id);
    const jobs = exists
      ? state.jobs.map((j) => (j.id === job.id ? job : j))
      : [job, ...state.jobs];
    return {
      jobs,
      activeJob: state.activeJob?.id === job.id || !state.activeJob ? job : state.activeJob,
      ...(job.status === 'completed' && job.output_model_url
        ? { activeModelUrl: job.output_model_url }
        : {}),
    };
  }),

  startReconstructionJob: (name, type, fileCount, customSizeMb, previewUrl) => {
    const finalSizeMb = customSizeMb || fileCount * (type === 'video' ? 12.5 : 8.0);
    const newJob: ReconstructionJob = {
      id: `job_${Date.now()}`,
      name: name || `Scan_${new Date().toLocaleTimeString()}`,
      capture_type: type,
      file_count: fileCount,
      total_size_mb: Math.round(finalSizeMb * 10) / 10,
      status: 'ingesting',
      progress_percentage: 5,
      current_stage: 'Image Ingestion & Quality Validation',
      elapsed_seconds: 0,
      estimated_remaining_seconds: 120,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      logs: [
        `[00:00] Initialized capture processing pipeline for ${fileCount} frames (${type})`,
        `[00:02] Ingesting media payload (${Math.round(finalSizeMb * 10) / 10} MB)...`,
        `[00:03] Checking motion blur and exposure variance across dataset...`,
      ],
      output_model_url: previewUrl || "./models/trityalok_scan_clean.glb",
      point_cloud_count: 0,
      mesh_vertex_count: 0,
      gaussian_splat_count: 0,
    };

    set(state => ({
      jobs: [newJob, ...state.jobs],
      activeJob: newJob,
    }));

    // Start simulation steps
    const stages: Array<{
      status: ReconstructionJob['status'];
      stageName: string;
      progress: number;
      log: string;
    }> = [
      { status: 'validating', stageName: 'Image Quality Validation', progress: 15, log: 'Frame sharpness validated: 98.4% passing blur threshold.' },
      { status: 'pose_estimation', stageName: 'Camera Pose Estimation (COLMAP SfM)', progress: 28, log: 'Camera trajectory solved: 6-DoF poses aligned with indoor inertial gravity vector.' },
      { status: 'feature_matching', stageName: 'Dense Feature Matching', progress: 42, log: 'Deep feature correspondence matched across 89,400 pairs.' },
      { status: 'point_cloud_generation', stageName: 'Point-Cloud Generation (Open3D)', progress: 58, log: 'Dense point-cloud reconstructed: 1,120,000 3D spatial points.' },
      { status: 'surface_reconstruction', stageName: 'Surface Reconstruction', progress: 72, log: 'Screened Poisson surface mesh generated: 340,000 polygon faces.' },
      { status: 'texture_generation', stageName: 'Texture Atlas Generation', progress: 85, log: 'PBR texture maps generated with ambient occlusion and roughness.' },
      { status: 'optimization_3d', stageName: '3D Optimization & Draco Compression', progress: 94, log: 'Mesh decimation and Draco compression reduced asset payload by 78%.' },
      { status: 'completed', stageName: 'Digital Twin Published', progress: 100, log: 'Reconstruction completed successfully! 3D twin ready for interactive navigation in TRITYALOK.' },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep >= stages.length) {
        clearInterval(interval);
        return;
      }
      const step = stages[currentStep];
      set(state => {
        if (!state.activeJob) return state;
        const updated = {
          ...state.activeJob,
          status: step.status,
          current_stage: step.stageName,
          progress_percentage: step.progress,
          elapsed_seconds: (currentStep + 1) * 3,
          estimated_remaining_seconds: Math.max(0, (stages.length - currentStep - 1) * 3),
          logs: [...state.activeJob.logs, `[00:${String((currentStep + 1) * 3).padStart(2, '0')}] ${step.log}`],
          point_cloud_count: step.progress >= 58 ? 1120000 : 0,
          mesh_vertex_count: step.progress >= 72 ? 340000 : 0,
          gaussian_splat_count: step.progress >= 58 ? 780000 : 0,
        };
        const updatedBuilding = step.status === 'completed' && name ? {
          ...state.building,
          name: name.trim() || state.building.name
        } : state.building;
        return {
          activeJob: updated,
          building: updatedBuilding,
          jobs: state.jobs.map(j => (j.id === updated.id ? updated : j)),
        };
      });
      currentStep++;
    }, 1800);
  },

  chatMessages: [
    {
      id: 'msg_welcome',
      sender: 'nexus',
      text: 'Greetings! I am **TrityaLok Nexus AI**, grounded strictly in this calibrated 3D scanned room. Ask me to locate **Master Bed Zone**, **Desk & Curtain Bay**, **TV & Media Wall**, **Corner Storage**, **Doorway Entrance**, or compute an obstacle-aware A* path.',
      timestamp: 'Just now',
    }
  ],
  addChatMessage: (msg) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    set(state => ({
      chatMessages: [...state.chatMessages, newMsg],
    }));
  },
  isAiThinking: false,
  setIsAiThinking: (val) => set({ isAiThinking: val }),
  voiceEnabled: false,
  setVoiceEnabled: (val) => set({ voiceEnabled: val }),

  isMobileDrawerOpen: false,
  setIsMobileDrawerOpen: (open) => set({ isMobileDrawerOpen: open }),
  isPoiModalOpen: false,
  setIsPoiModalOpen: (open) => set({ isPoiModalOpen: open }),
  isObstacleModalOpen: false,
  setIsObstacleModalOpen: (open) => set({ isObstacleModalOpen: open }),
  isArModalOpen: false,
  setIsArModalOpen: (open) => set({ isArModalOpen: open }),
  isLiveDemoModalOpen: false,
  setIsLiveDemoModalOpen: (open) => set({ isLiveDemoModalOpen: open }),
  isTechSpecsOpen: false,
  setIsTechSpecsOpen: (open) => set({ isTechSpecsOpen: open }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  selectedCategory: 'All',
  setSelectedCategory: (cat) => set({ selectedCategory: cat }),
}));
