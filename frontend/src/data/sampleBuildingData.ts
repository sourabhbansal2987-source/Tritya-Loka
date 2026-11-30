import { Building } from '../types';

const ZONE_CATEGORY_LABELS: Record<string, string> = {
  'Faculty Room': 'Bed Zone',
  Laboratory: 'Desk & Study',
  'Study Area': 'Media Wall',
  Reception: 'Storage & Floor',
  Entrance: 'Room Entrance',
};

export function formatZoneCategory(category: string): string {
  return ZONE_CATEGORY_LABELS[category] || category;
}

/**
 * TRITYALOK REAL SCANNED SPACE (Calibrated Resident Room)
 * Ground-truth coordinates extracted directly from cleaned trityalok_scan_clean.glb:
 * - Main Room Footprint: X in [-1.55, +0.85]m (2.40m), Z in [-1.75, +1.80]m (3.55m)
 * - Doorway Corridor Alcove (NE): X in [+0.85, +1.95]m, Z in [-1.75, -0.65]m
 * - Floor Plane: Y = 0.0m, Ceiling Height: Y = 2.60m
 * ALL POIs, NavMesh waypoints, and Simulation CAD walls strictly align 1:1 to this scan.
 */
export const REAL_SCANNED_SPACE_DATA: Building = {
  id: "trityalok_resident_space",
  name: "TrityaLok 3D Scanned Room (Calibrated)",
  code: "TRITYA-SCAN-01",
  institution: "Techfest IIT Bombay 2026 - Spatial Digital Twin",
  total_floors: 1,
  floors: [
    {
      id: 1,
      name: "Ground Level (Calibrated 3D Room)",
      elevation: 0.0,
      boundary: [
        { x: -1.55, y: 0.0, z: -1.75 },
        { x: 1.95, y: 0.0, z: -1.75 },
        { x: 1.95, y: 0.0, z: -0.65 },
        { x: 0.85, y: 0.0, z: -0.65 },
        { x: 0.85, y: 0.0, z: 1.80 },
        { x: -1.55, y: 0.0, z: 1.80 }
      ],
      rooms: [
        {
          id: "zone_entrance",
          name: "Doorway Corridor & Entrance",
          floor_id: 1,
          category: "Entrance",
          poi_id: "poi_entrance",
          area_sqm: 1.2,
          color_code: "#00F2FE",
          bounds: [
            { x: 0.75, y: 0.0, z: -1.75 },
            { x: 1.95, y: 0.0, z: -1.75 },
            { x: 1.95, y: 0.0, z: -0.65 },
            { x: 0.75, y: 0.0, z: -0.65 }
          ]
        },
        {
          id: "zone_bed",
          name: "Master Bed & Rest Zone",
          floor_id: 1,
          category: "Faculty Room",
          poi_id: "poi_bed",
          area_sqm: 2.0,
          color_code: "#10B981",
          bounds: [
            { x: -1.50, y: 0.0, z: -0.55 },
            { x: -0.45, y: 0.0, z: -0.55 },
            { x: -0.45, y: 0.0, z: 1.35 },
            { x: -1.50, y: 0.0, z: 1.35 }
          ]
        },
        {
          id: "zone_workstation",
          name: "Workstation & Curtain Bay",
          floor_id: 1,
          category: "Laboratory",
          poi_id: "poi_workstation",
          area_sqm: 1.1,
          color_code: "#8B5CF6",
          bounds: [
            { x: -1.45, y: 0.0, z: -1.70 },
            { x: -0.35, y: 0.0, z: -1.70 },
            { x: -0.35, y: 0.0, z: -0.65 },
            { x: -1.45, y: 0.0, z: -0.65 }
          ]
        },
        {
          id: "zone_window",
          name: "North Wall & Media Console",
          floor_id: 1,
          category: "Study Area",
          poi_id: "poi_window",
          area_sqm: 0.9,
          color_code: "#38BDF8",
          bounds: [
            { x: -0.35, y: 0.0, z: -1.70 },
            { x: 0.65, y: 0.0, z: -1.70 },
            { x: 0.65, y: 0.0, z: -1.05 },
            { x: -0.35, y: 0.0, z: -1.05 }
          ]
        },
        {
          id: "zone_wardrobe",
          name: "East Wall Storage & Corner",
          floor_id: 1,
          category: "Reception",
          poi_id: "poi_wardrobe",
          area_sqm: 0.8,
          color_code: "#F59E0B",
          bounds: [
            { x: 0.35, y: 0.0, z: 0.70 },
            { x: 0.85, y: 0.0, z: 0.70 },
            { x: 0.85, y: 0.0, z: 1.75 },
            { x: 0.35, y: 0.0, z: 1.75 }
          ]
        },
        {
          id: "zone_center",
          name: "Central Walkway Floor",
          floor_id: 1,
          category: "Reception",
          poi_id: "poi_center",
          area_sqm: 1.8,
          color_code: "#EC4899",
          bounds: [
            { x: -0.35, y: 0.0, z: -0.75 },
            { x: 0.50, y: 0.0, z: -0.75 },
            { x: 0.50, y: 0.0, z: 1.40 },
            { x: -0.35, y: 0.0, z: 1.40 }
          ]
        }
      ]
    }
  ],
  pois: [
    {
      id: "poi_entrance",
      name: "Doorway Entrance",
      category: "Entrance",
      floor_id: 1,
      coordinates: { x: 1.30, y: 0.15, z: -1.20 },
      description: "Primary doorway corridor opening on the North-East side of the scanned room.",
      room_number: "Door-01",
      accessibility: true,
      opening_hours: "24/7 Access",
      current_status: "Open",
      related_facilities: ["Door Frame", "Threshold Floor", "Corridor Entry"],
      tags: ["entrance", "door", "doorway", "exit", "corridor"]
    },
    {
      id: "poi_bed",
      name: "Master Bed Zone",
      category: "Faculty Room",
      floor_id: 1,
      coordinates: { x: -0.95, y: 0.62, z: 0.40 },
      description: "Primary resting bed along the West wall with patterned linen and bedside clearance.",
      room_number: "Bed-01",
      accessibility: true,
      opening_hours: "Always Open",
      current_status: "Open",
      related_facilities: ["Mattress", "Patterned Bedding", "Pillows"],
      tags: ["bed", "rest", "sleep", "mattress", "bedroom"]
    },
    {
      id: "poi_workstation",
      name: "Desk & Curtain Bay",
      category: "Laboratory",
      floor_id: 1,
      coordinates: { x: -0.85, y: 0.72, z: -1.15 },
      description: "North-West corner desk surface and curtain bay captured in high-overlap photogrammetry.",
      room_number: "Desk-01",
      accessibility: true,
      opening_hours: "24/7 Access",
      current_status: "Open",
      related_facilities: ["Study Table", "Curtain Drape", "Power Outlet"],
      tags: ["desk", "study", "workstation", "table", "curtain", "computer"]
    },
    {
      id: "poi_window",
      name: "TV & Media Wall",
      category: "Study Area",
      floor_id: 1,
      coordinates: { x: 0.15, y: 1.05, z: -1.45 },
      description: "North interior wall featuring flat-screen display mount and ambient room lighting.",
      room_number: "Wall-N",
      accessibility: true,
      opening_hours: "Always Open",
      current_status: "Open",
      related_facilities: ["Display Unit", "Wall Switchboard", "Ambient Light"],
      tags: ["tv", "wall", "window", "media", "display", "screen"]
    },
    {
      id: "poi_wardrobe",
      name: "Corner Storage",
      category: "Reception",
      floor_id: 1,
      coordinates: { x: 0.62, y: 0.55, z: 1.42 },
      description: "South-East storage corner adjacent to the bedside walkway.",
      room_number: "Rack-01",
      accessibility: true,
      opening_hours: "Always Open",
      current_status: "Open",
      related_facilities: ["Storage Shelf", "Organizer Rack", "Wall Partition"],
      tags: ["storage", "wardrobe", "shelf", "cabinet", "corner"]
    },
    {
      id: "poi_center",
      name: "Walkway Center",
      category: "Reception",
      floor_id: 1,
      coordinates: { x: 0.08, y: 0.10, z: 0.15 },
      description: "Open walkable floor corridor connecting the entrance doorway, bed, and desk.",
      room_number: "Floor-Hub",
      accessibility: true,
      opening_hours: "24/7 Access",
      current_status: "Open",
      related_facilities: ["Tiled Floor", "Clearance Corridor", "VR Spawn Anchor"],
      tags: ["center", "floor", "walkway", "hub", "hall"]
    }
  ],
  nodes: [
    {
      id: "node_entrance",
      name: "Doorway Entrance Node",
      floor_id: 1,
      coordinates: { x: 1.30, y: 0.12, z: -1.20 },
      is_poi: true,
      poi_id: "poi_entrance",
      is_transit: false,
      walkable: true
    },
    {
      id: "node_door_turn",
      name: "Corridor Turn Waypoint",
      floor_id: 1,
      coordinates: { x: 0.35, y: 0.12, z: -1.00 },
      is_poi: false,
      is_transit: false,
      walkable: true
    },
    {
      id: "node_window",
      name: "Media Wall Access Node",
      floor_id: 1,
      coordinates: { x: 0.05, y: 0.12, z: -1.20 },
      is_poi: true,
      poi_id: "poi_window",
      is_transit: false,
      walkable: true
    },
    {
      id: "node_workstation",
      name: "Desk Access Node",
      floor_id: 1,
      coordinates: { x: -0.45, y: 0.12, z: -0.95 },
      is_poi: true,
      poi_id: "poi_workstation",
      is_transit: false,
      walkable: true
    },
    {
      id: "node_center",
      name: "Walkway Center Node",
      floor_id: 1,
      coordinates: { x: 0.05, y: 0.12, z: 0.35 },
      is_poi: true,
      poi_id: "poi_center",
      is_transit: false,
      walkable: true
    },
    {
      id: "node_bed",
      name: "Bed Access Node",
      floor_id: 1,
      coordinates: { x: -0.32, y: 0.12, z: 0.40 },
      is_poi: true,
      poi_id: "poi_bed",
      is_transit: false,
      walkable: true
    },
    {
      id: "node_wardrobe",
      name: "Storage Corner Node",
      floor_id: 1,
      coordinates: { x: 0.28, y: 0.12, z: 1.25 },
      is_poi: true,
      poi_id: "poi_wardrobe",
      is_transit: false,
      walkable: true
    }
  ],
  edges: [
    {
      id: "edge_ent_turn",
      source_node_id: "node_entrance",
      target_node_id: "node_door_turn",
      distance: 0.97,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_turn_window",
      source_node_id: "node_door_turn",
      target_node_id: "node_window",
      distance: 0.36,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_window_work",
      source_node_id: "node_window",
      target_node_id: "node_workstation",
      distance: 0.56,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_turn_center",
      source_node_id: "node_door_turn",
      target_node_id: "node_center",
      distance: 1.38,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_work_center",
      source_node_id: "node_workstation",
      target_node_id: "node_center",
      distance: 1.39,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_center_bed",
      source_node_id: "node_center",
      target_node_id: "node_bed",
      distance: 0.37,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_center_wardrobe",
      source_node_id: "node_center",
      target_node_id: "node_wardrobe",
      distance: 0.93,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    },
    {
      id: "edge_bed_wardrobe",
      source_node_id: "node_bed",
      target_node_id: "node_wardrobe",
      distance: 1.04,
      direction: "both",
      floor_id: 1,
      is_accessible: true,
      is_blocked: false
    }
  ],
  obstacles: [
    {
      id: "obs_bed_frame",
      name: "Bed Platform Footprint",
      floor_id: 1,
      coordinates: { x: -0.98, y: 0.30, z: 0.40 },
      dimensions: { x: 1.05, y: 0.60, z: 1.90 },
      severity: "blocked",
      type: "permanent",
      description: "Master bed structure along West wall",
      active: true
    },
    {
      id: "obs_work_desk",
      name: "Desk Surface Footprint",
      floor_id: 1,
      coordinates: { x: -0.90, y: 0.38, z: -1.20 },
      dimensions: { x: 1.00, y: 0.76, z: 0.95 },
      severity: "blocked",
      type: "permanent",
      description: "Workstation desk and table obstacle",
      active: true
    },
    {
      id: "obs_walkway_hazard",
      name: "Walkway Luggage Bag",
      floor_id: 1,
      edge_id: "edge_turn_center",
      coordinates: { x: 0.15, y: 0.20, z: -0.30 },
      dimensions: { x: 0.45, y: 0.40, z: 0.45 },
      severity: "blocked",
      type: "temporary",
      description: "Toggleable obstacle along main walkway to demonstrate A* rerouting via Desk Bay",
      active: false
    }
  ]
};

export const HOME_APARTMENT_DATA = REAL_SCANNED_SPACE_DATA;
export const SAMPLE_BUILDING_DATA = REAL_SCANNED_SPACE_DATA;
export const AVAILABLE_BUILDINGS: Building[] = [REAL_SCANNED_SPACE_DATA];
