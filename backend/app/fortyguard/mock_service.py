import uuid

class MockFortyGuardClient:
    async def start_heatmap(self, polygon: dict) -> str:
        return f"mock-heatmap-{uuid.uuid4()}"

    async def start_satellite_segmentation(self, polygon: dict) -> str:
        return f"mock-satellite-{uuid.uuid4()}"

    async def start_streetview_segmentation(self, polygon: dict) -> str:
        return f"mock-streetview-{uuid.uuid4()}"

    async def start_environmental_params(self, polygon: dict) -> str:
        return f"mock-env-{uuid.uuid4()}"

    async def check_status(self, activity_id: str) -> dict:
        # Return mock GeoJSON
        return {
            "status": "COMPLETED",
            "data": {
                "type": "FeatureCollection",
                "features": []
            }
        }

    async def check_credits(self) -> float:
        return 9999.0
