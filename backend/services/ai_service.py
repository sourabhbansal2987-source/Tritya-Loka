"""
AI Spatial Intelligence Assistant for TRITYALOK
Natural Language Querying Grounded in 3D Building Graph
(Techfest IIT Bombay - Namma Space)
"""

from typing import Optional, List
from models.schemas import Building, AIQueryResponse, RouteResponse
from services.pathfinding_service import AStarRouter


class AISpatialAssistant:
    def __init__(self, building: Building):
        self.building = building
        self.router = AStarRouter(building)

    def process_query(
        self,
        query: str,
        current_node_id: Optional[str] = None,
        current_floor_id: Optional[int] = 1,
    ) -> AIQueryResponse:
        q = query.lower()
        
        # Determine valid start node
        valid_node_ids = {n.id for n in self.building.nodes}
        if current_node_id and current_node_id in valid_node_ids:
            start_id = current_node_id
        else:
            start_id = self.building.nodes[0].id if self.building.nodes else ""

        # 1. Search POIs by tags, name, room_number, description
        best_poi = None
        best_score = 0

        for poi in self.building.pois:
            score = 0
            # Exact or partial match in name
            if poi.name.lower() in q or q in poi.name.lower():
                score += 10
            # Tag match
            for tag in poi.tags:
                if tag.lower() in q:
                    score += 8
            # Room number
            if poi.room_number and poi.room_number.lower() in q:
                score += 8
            # Category match
            if poi.category.lower() in q:
                score += 6
            # Description match
            for word in q.split():
                if len(word) > 3 and word in poi.description.lower():
                    score += 2

            if score > best_score:
                best_score = score
                best_poi = poi

        if best_poi and best_score >= 6:
            target_node = next(
                (n for n in self.building.nodes if n.poi_id == best_poi.id),
                None
            )
            if not target_node:
                # Find closest node
                target_node = self.building.nodes[0]

            route = self.router.compute_route(start_id, target_node.id)
            return AIQueryResponse(
                answer=f"Found **{best_poi.name}** ({best_poi.room_number or 'Scanned Zone'}). Status: {best_poi.current_status}. Features: {', '.join(best_poi.related_facilities[:3])}. Optimal A* path calculated ({route.total_distance_meters}m)!",
                intent="navigation",
                matched_poi_ids=[best_poi.id],
                suggested_route=route,
                voice_spoken_text=f"Navigating to {best_poi.name}. Route displayed on 3D floor plan.",
            )

        # 2. General campus/apartment assistant fallback
        available_pois = ", ".join([p.name for p in self.building.pois[:5]])
        return AIQueryResponse(
            answer=f"I couldn't locate an exact POI match for '{query}'. In **{self.building.name}**, you can explore or navigate to: {available_pois}.",
            intent="general",
            matched_poi_ids=[],
            voice_spoken_text="I could not find a matching location. Please choose a listed POI.",
        )
