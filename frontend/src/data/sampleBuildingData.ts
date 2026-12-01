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

export const STUDY_APARTMENT_SPACE_DATA: Building = {
  "id": "trityalok_study_apartment",
  "name": "Study Apartment & Entry Lobby (Capture 1 Clean)",
  "code": "CAP-R2-STUDY",
  "institution": "TrityaLok Round 2 \u00b7 Capture Video (Clothes-Free)",
  "total_floors": 1,
  "model_url": "./models/trityalok_study_space.glb",
  "default_spawn": {
    "x": -1.15,
    "y": 1.48,
    "z": -2.05
  },
  "default_target": {
    "x": -0.85,
    "y": 0.9,
    "z": -0.1
  },
  "mesh_stats": {
    "vertices": 119903,
    "triangles": 186502,
    "size_mb": 6.51,
    "overlap_pct": 81.4,
    "mae_cm": 0.74
  },
  "floors": [
    {
      "id": 1,
      "name": "Apartment Floor (Study Bedroom + Entry Lobby)",
      "elevation": 0.0,
      "boundary": [
        {
          "x": -2.35,
          "y": 0,
          "z": -4.05
        },
        {
          "x": 1.75,
          "y": 0,
          "z": -4.05
        },
        {
          "x": 1.75,
          "y": 0,
          "z": -1.5
        },
        {
          "x": 2.3,
          "y": 0,
          "z": -0.6
        },
        {
          "x": 2.3,
          "y": 0,
          "z": 0.55
        },
        {
          "x": 0.15,
          "y": 0,
          "z": 0.55
        },
        {
          "x": 0.15,
          "y": 0,
          "z": 2.95
        },
        {
          "x": -2.65,
          "y": 0,
          "z": 2.95
        },
        {
          "x": -2.65,
          "y": 0,
          "z": 0.95
        },
        {
          "x": -1.75,
          "y": 0,
          "z": 0.2
        },
        {
          "x": -2.35,
          "y": 0,
          "z": -2.35
        }
      ],
      "rooms": [
        {
          "id": "zone_study_bedroom",
          "name": "Study Bedroom",
          "floor_id": 1,
          "category": "Study Area",
          "poi_id": "poi_study_center",
          "area_sqm": 18.2,
          "color_code": "#ec4899",
          "bounds": [
            {
              "x": -2.35,
              "y": 0,
              "z": -4.05
            },
            {
              "x": 1.75,
              "y": 0,
              "z": -4.05
            },
            {
              "x": 1.75,
              "y": 0,
              "z": 0.55
            },
            {
              "x": -2.35,
              "y": 0,
              "z": 0.55
            }
          ]
        },
        {
          "id": "zone_entry_lobby",
          "name": "Entry Lobby & Stairwell",
          "floor_id": 1,
          "category": "Entrance",
          "poi_id": "poi_entry_table",
          "area_sqm": 6.6,
          "color_code": "#f59e0b",
          "bounds": [
            {
              "x": -2.65,
              "y": 0,
              "z": 0.55
            },
            {
              "x": 0.15,
              "y": 0,
              "z": 0.55
            },
            {
              "x": 0.15,
              "y": 0,
              "z": 2.95
            },
            {
              "x": -2.65,
              "y": 0,
              "z": 2.95
            }
          ]
        }
      ]
    }
  ],
  "pois": [
    {
      "id": "poi_entry_table",
      "name": "Entry Lobby & Console Table",
      "category": "Entrance",
      "floor_id": 1,
      "room_number": "Lobby-01",
      "coordinates": {
        "x": -1.55,
        "y": 0.25,
        "z": 2.05
      },
      "description": "Stairwell entry threshold, covered console table, and archway looking into Study Bedroom.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Console Table",
        "Archway",
        "Stairwell Threshold"
      ],
      "tags": [
        "entrance",
        "lobby",
        "table",
        "stairs",
        "archway"
      ]
    },
    {
      "id": "poi_yellow_door",
      "name": "Yellow Interconnecting Door",
      "category": "Entrance",
      "floor_id": 1,
      "room_number": "Door-02",
      "coordinates": {
        "x": -0.85,
        "y": 0.25,
        "z": 0.2
      },
      "description": "Wooden yellow doorway linking the Entry Lobby into the main Study Bedroom.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Door Leaf",
        "Marble Threshold"
      ],
      "tags": [
        "door",
        "yellow door",
        "threshold",
        "entry"
      ]
    },
    {
      "id": "poi_notebooks_bed",
      "name": "Study Notebooks & South Bed",
      "category": "Study Area",
      "floor_id": 1,
      "room_number": "Bed-01",
      "coordinates": {
        "x": -1.0,
        "y": 0.25,
        "z": -0.85
      },
      "description": "Single bed with yellow patterned sheet, open white study notebooks, and brown comforter.",
      "accessibility": true,
      "opening_hours": "Always Available",
      "current_status": "Open",
      "related_facilities": [
        "Open Notebooks",
        "Study Mattress",
        "Power Outlet"
      ],
      "tags": [
        "bed",
        "notebooks",
        "study",
        "desk",
        "books"
      ]
    },
    {
      "id": "poi_kettle_shelf",
      "name": "Kettle & Supply Shelf",
      "category": "Study Area",
      "floor_id": 1,
      "room_number": "Rack-01",
      "coordinates": {
        "x": -0.5,
        "y": 0.35,
        "z": -1.65
      },
      "description": "Multi-tier shelving unit holding electric kettle, water bottles, and organized study items.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Electric Kettle",
        "Storage Rack",
        "Water Bottles"
      ],
      "tags": [
        "kettle",
        "shelf",
        "rack",
        "water",
        "bottles",
        "storage"
      ]
    },
    {
      "id": "poi_study_center",
      "name": "Central Study Walkway",
      "category": "Reception",
      "floor_id": 1,
      "room_number": "Hall-01",
      "coordinates": {
        "x": -1.15,
        "y": 0.15,
        "z": -2.05
      },
      "description": "Unobstructed wooden-laminate central walkway spine inside the Study Bedroom.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Laminate Floor",
        "Main Aisle"
      ],
      "tags": [
        "center",
        "walkway",
        "aisle",
        "floor"
      ]
    },
    {
      "id": "poi_laptop_bed",
      "name": "Laptop & North Window Bed",
      "category": "Study Area",
      "floor_id": 1,
      "room_number": "Bed-02",
      "coordinates": {
        "x": -1.35,
        "y": 0.25,
        "z": -3.25
      },
      "description": "North study bed with blue blanket, open laptop, and twin natural-daylight windows.",
      "accessibility": true,
      "opening_hours": "Always Available",
      "current_status": "Open",
      "related_facilities": [
        "Laptop",
        "Twin Windows",
        "Extension Cord"
      ],
      "tags": [
        "laptop",
        "north bed",
        "computer",
        "window",
        "bed"
      ]
    },
    {
      "id": "poi_balcony_mesh_door",
      "name": "Mesh Balcony Door & Transom",
      "category": "Emergency Exit",
      "floor_id": 1,
      "room_number": "Exit-01",
      "coordinates": {
        "x": -1.7,
        "y": 0.25,
        "z": -3.55
      },
      "description": "North-west screened balcony exit door with upper louvered daylight transom.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Mesh Door",
        "Louvered Transom",
        "Daylight Access"
      ],
      "tags": [
        "balcony",
        "mesh door",
        "window",
        "daylight",
        "exit",
        "transom"
      ]
    }
  ],
  "nodes": [
    {
      "id": "node_lobby_entry",
      "name": "Entry Lobby & Table",
      "floor_id": 1,
      "coordinates": {
        "x": -1.55,
        "y": 0.0,
        "z": 2.05
      },
      "is_poi": true,
      "poi_id": "poi_entry_table",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_lobby_stair",
      "name": "Stairwell Lobby Threshold",
      "floor_id": 1,
      "coordinates": {
        "x": -0.35,
        "y": 0.0,
        "z": 1.45
      },
      "is_poi": false,
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_door_thresh",
      "name": "Yellow Interconnecting Door",
      "floor_id": 1,
      "coordinates": {
        "x": -0.85,
        "y": 0.0,
        "z": 0.2
      },
      "is_poi": true,
      "poi_id": "poi_yellow_door",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_aisle_south",
      "name": "South Notebooks Bed Access",
      "floor_id": 1,
      "coordinates": {
        "x": -1.0,
        "y": 0.0,
        "z": -0.85
      },
      "is_poi": true,
      "poi_id": "poi_notebooks_bed",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_aisle_mid",
      "name": "Central Study Walkway",
      "floor_id": 1,
      "coordinates": {
        "x": -1.15,
        "y": 0.0,
        "z": -2.05
      },
      "is_poi": true,
      "poi_id": "poi_study_center",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_aisle_east",
      "name": "Kettle Shelf East Detour",
      "floor_id": 1,
      "coordinates": {
        "x": -0.5,
        "y": 0.0,
        "z": -1.65
      },
      "is_poi": true,
      "poi_id": "poi_kettle_shelf",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_aisle_north",
      "name": "North Laptop Bed Access",
      "floor_id": 1,
      "coordinates": {
        "x": -1.35,
        "y": 0.0,
        "z": -3.25
      },
      "is_poi": true,
      "poi_id": "poi_laptop_bed",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_balcony_door",
      "name": "Mesh Balcony Door Threshold",
      "floor_id": 1,
      "coordinates": {
        "x": -1.7,
        "y": 0.0,
        "z": -3.55
      },
      "is_poi": true,
      "poi_id": "poi_balcony_mesh_door",
      "is_transit": false,
      "walkable": true
    }
  ],
  "edges": [
    {
      "id": "edge_lobby_stair",
      "source_node_id": "node_lobby_entry",
      "target_node_id": "node_lobby_stair",
      "distance": 1.34,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_stair_door",
      "source_node_id": "node_lobby_stair",
      "target_node_id": "node_door_thresh",
      "distance": 1.35,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_lobby_door",
      "source_node_id": "node_lobby_entry",
      "target_node_id": "node_door_thresh",
      "distance": 1.98,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_door_south",
      "source_node_id": "node_door_thresh",
      "target_node_id": "node_aisle_south",
      "distance": 1.06,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_south_mid",
      "source_node_id": "node_aisle_south",
      "target_node_id": "node_aisle_mid",
      "distance": 1.21,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_south_east",
      "source_node_id": "node_aisle_south",
      "target_node_id": "node_aisle_east",
      "distance": 0.94,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_east_mid",
      "source_node_id": "node_aisle_east",
      "target_node_id": "node_aisle_mid",
      "distance": 0.76,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_east_north",
      "source_node_id": "node_aisle_east",
      "target_node_id": "node_aisle_north",
      "distance": 1.81,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_mid_north",
      "source_node_id": "node_aisle_mid",
      "target_node_id": "node_aisle_north",
      "distance": 1.22,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_north_balcony",
      "source_node_id": "node_aisle_north",
      "target_node_id": "node_balcony_door",
      "distance": 0.46,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    }
  ],
  "obstacles": [
    {
      "id": "obs_notebooks_bed",
      "name": "South Notebooks Bed Footprint",
      "floor_id": 1,
      "coordinates": {
        "x": 0.62,
        "y": 0.35,
        "z": -0.9
      },
      "dimensions": {
        "x": 1.85,
        "y": 0.7,
        "z": 1.2
      },
      "type": "permanent",
      "severity": "blocked",
      "description": "Single bed holding open notebooks along the East-South wall.",
      "active": true
    },
    {
      "id": "obs_laptop_bed",
      "name": "North Laptop Bed Footprint",
      "floor_id": 1,
      "coordinates": {
        "x": 0.68,
        "y": 0.35,
        "z": -3.28
      },
      "dimensions": {
        "x": 1.95,
        "y": 0.7,
        "z": 1.25
      },
      "type": "permanent",
      "severity": "blocked",
      "description": "Single bed with open laptop along the North window wall.",
      "active": true
    },
    {
      "id": "obs_walkway_hazard",
      "name": "Main Study Aisle Obstruction",
      "floor_id": 1,
      "edge_id": "edge_south_mid",
      "coordinates": {
        "x": -1.08,
        "y": 0.25,
        "z": -1.45
      },
      "dimensions": {
        "x": 0.5,
        "y": 0.5,
        "z": 0.5
      },
      "type": "temporary",
      "severity": "blocked",
      "description": "Toggleable temporary obstruction along central aisle triggering A* bypass via Kettle Shelf.",
      "active": false
    }
  ]
};

export const CORRIDOR_BALCONY_SPACE_DATA: Building = {
  "id": "trityalok_corridor_balcony",
  "name": "Hostel Balcony, Corridor & Stairhead (Capture 2)",
  "code": "CAP-R2-BALC",
  "institution": "TrityaLok Round 2 \u00b7 Capture Video 1 (Curated Multi-Zone)",
  "total_floors": 1,
  "model_url": "./models/trityalok_corridor_space.glb",
  "default_spawn": {
    "x": -2.3,
    "y": 1.45,
    "z": 1.62
  },
  "default_target": {
    "x": 1.8,
    "y": 0.85,
    "z": 1.6
  },
  "mesh_stats": {
    "vertices": 117688,
    "triangles": 139687,
    "size_mb": 5.87,
    "overlap_pct": 79.2,
    "mae_cm": 0.85
  },
  "floors": [
    {
      "id": 1,
      "name": "Upper Gallery & Stairhead Level",
      "elevation": 0.0,
      "boundary": [
        {
          "x": -4.55,
          "y": 0,
          "z": -0.95
        },
        {
          "x": -2.9,
          "y": 0,
          "z": -0.95
        },
        {
          "x": -2.9,
          "y": 0,
          "z": 1.05
        },
        {
          "x": 2.55,
          "y": 0,
          "z": 1.05
        },
        {
          "x": 2.55,
          "y": 0,
          "z": -1.6
        },
        {
          "x": 3.85,
          "y": 0,
          "z": -1.6
        },
        {
          "x": 3.85,
          "y": 0,
          "z": 1.05
        },
        {
          "x": 4.65,
          "y": 0,
          "z": 1.05
        },
        {
          "x": 4.65,
          "y": 0,
          "z": 2.45
        },
        {
          "x": -4.55,
          "y": 0,
          "z": 2.45
        }
      ],
      "rooms": [
        {
          "id": "zone_pink_balcony",
          "name": "Open Pink Parapet Balcony",
          "floor_id": 1,
          "category": "Cafeteria",
          "poi_id": "poi_balcony_cutouts",
          "area_sqm": 12.9,
          "color_code": "#f43f5e",
          "bounds": [
            {
              "x": -4.55,
              "y": 0,
              "z": 1.05
            },
            {
              "x": 4.65,
              "y": 0,
              "z": 1.05
            },
            {
              "x": 4.65,
              "y": 0,
              "z": 2.45
            },
            {
              "x": -4.55,
              "y": 0,
              "z": 2.45
            }
          ]
        },
        {
          "id": "zone_corridor_vest",
          "name": "Hostel Corridor Entry",
          "floor_id": 1,
          "category": "Entrance",
          "poi_id": "poi_corridor_wing",
          "area_sqm": 3.3,
          "color_code": "#06b6d4",
          "bounds": [
            {
              "x": -4.55,
              "y": 0,
              "z": -0.95
            },
            {
              "x": -2.9,
              "y": 0,
              "z": -0.95
            },
            {
              "x": -2.9,
              "y": 0,
              "z": 1.05
            },
            {
              "x": -4.55,
              "y": 0,
              "z": 1.05
            }
          ]
        },
        {
          "id": "zone_stairhead_wing",
          "name": "Stairwell Access & Landing",
          "floor_id": 1,
          "category": "Staircase",
          "poi_id": "poi_marble_stairhead",
          "area_sqm": 3.4,
          "color_code": "#8b5cf6",
          "bounds": [
            {
              "x": 2.55,
              "y": 0,
              "z": -1.6
            },
            {
              "x": 3.85,
              "y": 0,
              "z": -1.6
            },
            {
              "x": 3.85,
              "y": 0,
              "z": 1.05
            },
            {
              "x": 2.55,
              "y": 0,
              "z": 1.05
            }
          ]
        }
      ]
    }
  ],
  "pois": [
    {
      "id": "poi_corridor_wing",
      "name": "Hostel Corridor Entrance",
      "category": "Entrance",
      "floor_id": 1,
      "room_number": "Corr-01",
      "coordinates": {
        "x": -4.2,
        "y": 0.25,
        "z": -0.25
      },
      "description": "Doorway threshold connecting the indoor hostel wing into the outdoor balcony walkway.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Corridor Entry",
        "Door Frame",
        "Marble Floor"
      ],
      "tags": [
        "corridor",
        "entrance",
        "door",
        "vestibule",
        "wing"
      ]
    },
    {
      "id": "poi_scroll_railing",
      "name": "Scroll Iron Balcony Railing",
      "category": "Emergency Exit",
      "floor_id": 1,
      "room_number": "Balc-W",
      "coordinates": {
        "x": -3.7,
        "y": 0.45,
        "z": 1.65
      },
      "description": "Decorative wrought-iron scrollwork railing overlooking exterior campus grounds.",
      "accessibility": true,
      "opening_hours": "24/7 Open",
      "current_status": "Open",
      "related_facilities": [
        "Iron Railing",
        "Daylight Bay"
      ],
      "tags": [
        "railing",
        "scroll",
        "balcony",
        "exterior",
        "window"
      ]
    },
    {
      "id": "poi_aqua_dustbin",
      "name": "Aqua Utility Dustbin Corner",
      "category": "Reception",
      "floor_id": 1,
      "room_number": "Balc-02",
      "coordinates": {
        "x": -1.85,
        "y": 0.35,
        "z": 1.55
      },
      "description": "Covered turquoise utility bin beside pink parapet cutouts along main walkway.",
      "accessibility": true,
      "opening_hours": "24/7 Open",
      "current_status": "Open",
      "related_facilities": [
        "Utility Bin",
        "Parapet Wall",
        "Marble Floor"
      ],
      "tags": [
        "dustbin",
        "bin",
        "aqua",
        "utility",
        "corner"
      ]
    },
    {
      "id": "poi_balcony_cutouts",
      "name": "Balcony Slit Cutout Spine",
      "category": "Study Area",
      "floor_id": 1,
      "room_number": "Balc-C",
      "coordinates": {
        "x": 0.25,
        "y": 0.25,
        "z": 1.45
      },
      "description": "Central 1.4m-wide marble gallery flanked by vertical parapet cutout openings.",
      "accessibility": true,
      "opening_hours": "24/7 Open",
      "current_status": "Open",
      "related_facilities": [
        "Marble Spine",
        "Ventilation Cutouts"
      ],
      "tags": [
        "center",
        "cutouts",
        "balcony",
        "walkway",
        "parapet"
      ]
    },
    {
      "id": "poi_stair_landing",
      "name": "Stairwell Junction Alcove",
      "category": "Staircase",
      "floor_id": 1,
      "room_number": "Stair-J",
      "coordinates": {
        "x": 2.25,
        "y": 0.25,
        "z": 1.65
      },
      "description": "Balcony junction turning north into the main stairwell descent to cooler landing.",
      "accessibility": true,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Stair Junction",
        "Green Dado Wall"
      ],
      "tags": [
        "junction",
        "landing",
        "turn",
        "stairwell"
      ]
    },
    {
      "id": "poi_marble_stairhead",
      "name": "Marble Staircase Head",
      "category": "Staircase",
      "floor_id": 1,
      "room_number": "Stair-01",
      "coordinates": {
        "x": 3.15,
        "y": 0.25,
        "z": 0.3
      },
      "description": "Upper granite/marble stairwell leading down toward the air cooler and bench landing.",
      "accessibility": false,
      "opening_hours": "24/7 Access",
      "current_status": "Open",
      "related_facilities": [
        "Marble Treads",
        "Switchboard",
        "Lower Cooler Wing"
      ],
      "tags": [
        "stairs",
        "staircase",
        "cooler",
        "steps",
        "descent"
      ]
    },
    {
      "id": "poi_east_alcove",
      "name": "East Seating & Door Alcove",
      "category": "Cafeteria",
      "floor_id": 1,
      "room_number": "Balc-E",
      "coordinates": {
        "x": 3.95,
        "y": 0.25,
        "z": 1.65
      },
      "description": "East wing balcony end with red seating chairs and adjacent room access.",
      "accessibility": true,
      "opening_hours": "24/7 Open",
      "current_status": "Open",
      "related_facilities": [
        "Red Chairs",
        "East Wing"
      ],
      "tags": [
        "chairs",
        "east",
        "seating",
        "alcove",
        "balcony"
      ]
    }
  ],
  "nodes": [
    {
      "id": "node_corridor_entry",
      "name": "Hostel Corridor Vestibule",
      "floor_id": 1,
      "coordinates": {
        "x": -4.2,
        "y": 0.0,
        "z": -0.25
      },
      "is_poi": true,
      "poi_id": "poi_corridor_wing",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_scroll_railing",
      "name": "Scroll Railing Alcove",
      "floor_id": 1,
      "coordinates": {
        "x": -3.7,
        "y": 0.0,
        "z": 1.65
      },
      "is_poi": true,
      "poi_id": "poi_scroll_railing",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_aqua_dustbin",
      "name": "Aqua Dustbin & Cutouts",
      "floor_id": 1,
      "coordinates": {
        "x": -1.85,
        "y": 0.0,
        "z": 1.55
      },
      "is_poi": true,
      "poi_id": "poi_aqua_dustbin",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_balcony_mid_n",
      "name": "Balcony Inner Walk Lane",
      "floor_id": 1,
      "coordinates": {
        "x": 0.25,
        "y": 0.0,
        "z": 1.45
      },
      "is_poi": true,
      "poi_id": "poi_balcony_cutouts",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_balcony_mid_s",
      "name": "Balcony Parapet Bypass",
      "floor_id": 1,
      "coordinates": {
        "x": 0.25,
        "y": 0.0,
        "z": 2.02
      },
      "is_poi": false,
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_stairhead_entry",
      "name": "Stairwell Access Landing",
      "floor_id": 1,
      "coordinates": {
        "x": 2.25,
        "y": 0.0,
        "z": 1.65
      },
      "is_poi": true,
      "poi_id": "poi_stair_landing",
      "is_transit": false,
      "walkable": true
    },
    {
      "id": "node_stairhead_top",
      "name": "Downward Marble Stairhead",
      "floor_id": 1,
      "coordinates": {
        "x": 3.15,
        "y": 0.0,
        "z": 0.3
      },
      "is_poi": true,
      "poi_id": "poi_marble_stairhead",
      "is_transit": true,
      "walkable": true
    },
    {
      "id": "node_east_balcony",
      "name": "East Seating Alcove",
      "floor_id": 1,
      "coordinates": {
        "x": 3.95,
        "y": 0.0,
        "z": 1.65
      },
      "is_poi": true,
      "poi_id": "poi_east_alcove",
      "is_transit": false,
      "walkable": true
    }
  ],
  "edges": [
    {
      "id": "edge_corr_rail",
      "source_node_id": "node_corridor_entry",
      "target_node_id": "node_scroll_railing",
      "distance": 1.96,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_rail_bin",
      "source_node_id": "node_scroll_railing",
      "target_node_id": "node_aqua_dustbin",
      "distance": 1.85,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_bin_mid_n",
      "source_node_id": "node_aqua_dustbin",
      "target_node_id": "node_balcony_mid_n",
      "distance": 2.1,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_bin_mid_s",
      "source_node_id": "node_aqua_dustbin",
      "target_node_id": "node_balcony_mid_s",
      "distance": 2.15,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_mid_n_stair",
      "source_node_id": "node_balcony_mid_n",
      "target_node_id": "node_stairhead_entry",
      "distance": 2.01,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_mid_s_stair",
      "source_node_id": "node_balcony_mid_s",
      "target_node_id": "node_stairhead_entry",
      "distance": 2.03,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_stair_top",
      "source_node_id": "node_stairhead_entry",
      "target_node_id": "node_stairhead_top",
      "distance": 1.62,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    },
    {
      "id": "edge_stair_east",
      "source_node_id": "node_stairhead_entry",
      "target_node_id": "node_east_balcony",
      "distance": 1.7,
      "direction": "both",
      "floor_id": 1,
      "is_accessible": true,
      "is_blocked": false
    }
  ],
  "obstacles": [
    {
      "id": "obs_aqua_dustbin",
      "name": "Aqua Dustbin Base",
      "floor_id": 1,
      "coordinates": {
        "x": -2.05,
        "y": 0.32,
        "z": 2.08
      },
      "dimensions": {
        "x": 0.42,
        "y": 0.65,
        "z": 0.42
      },
      "type": "permanent",
      "severity": "blocked",
      "description": "Physical turquoise utility bin positioned against southern parapet wall.",
      "active": true
    },
    {
      "id": "obs_stairwell_drop",
      "name": "Stairwell Descent Edge",
      "floor_id": 1,
      "coordinates": {
        "x": 3.15,
        "y": 0.45,
        "z": -1.25
      },
      "dimensions": {
        "x": 1.15,
        "y": 0.9,
        "z": 0.5
      },
      "type": "permanent",
      "severity": "blocked",
      "description": "Physical stairwell guard perimeter above vertical steps.",
      "active": true
    },
    {
      "id": "obs_walkway_hazard",
      "name": "Balcony Inner Lane Hazard",
      "floor_id": 1,
      "edge_id": "edge_bin_mid_n",
      "coordinates": {
        "x": -0.75,
        "y": 0.25,
        "z": 1.45
      },
      "dimensions": {
        "x": 0.48,
        "y": 0.55,
        "z": 0.48
      },
      "type": "temporary",
      "severity": "blocked",
      "description": "Toggleable cleaning cart blocking inner balcony lane to trigger A* parapet bypass.",
      "active": false
    }
  ]
};

export const HOME_APARTMENT_DATA = STUDY_APARTMENT_SPACE_DATA;
export const SAMPLE_BUILDING_DATA = STUDY_APARTMENT_SPACE_DATA;
export const AVAILABLE_BUILDINGS: Building[] = [
  STUDY_APARTMENT_SPACE_DATA,
  CORRIDOR_BALCONY_SPACE_DATA,
  REAL_SCANNED_SPACE_DATA,
];
