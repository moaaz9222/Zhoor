import httpx
import logging
from typing import Dict, Any, Optional
from app.config import settings

logger = logging.getLogger("fortyguard")

class FortyGuardClient:
    def __init__(self, base_url: Optional[str] = None, api_key: Optional[str] = None):
        self.base_url = base_url or settings.FORTYGUARD_API_URL
        self.api_key = api_key or settings.FORTYGUARD_API_KEY
        self.headers = {
            "api-key": self.api_key,
            "Content-Type": "application/json"
        }

    def _format_polygon_payload(self, polygon: Any) -> Dict[str, Any]:
        """Ensures polygon is formatted as a GeoJSON FeatureCollection."""
        if isinstance(polygon, dict) and polygon.get("type") == "FeatureCollection":
            return polygon
        
        if isinstance(polygon, dict) and polygon.get("type") == "Feature":
            return {"type": "FeatureCollection", "features": [polygon]}
        
        if isinstance(polygon, dict) and polygon.get("type") == "Polygon":
            return {
                "type": "FeatureCollection",
                "features": [
                    {
                        "type": "Feature",
                        "properties": {},
                        "geometry": polygon
                    }
                ]
            }
        
        # Fallback default AOI (Al-Malqa, Riyadh)
        return {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "properties": {},
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [[
                            [46.6120, 24.7820],
                            [46.6320, 24.7820],
                            [46.6320, 24.8020],
                            [46.6120, 24.8020],
                            [46.6120, 24.7820]
                        ]]
                    }
                }
            ]
        }

    async def start_heatmap(
        self,
        polygon: Any,
        start_date: str = "2024-07-15",
        start_time: str = "14:00",
        filter_type: int = 1,
        granularity: int = 100
    ) -> Optional[str]:
        """POST /v1/heatmap -> activity_id"""
        payload = {
            "polygon_aoi": self._format_polygon_payload(polygon),
            "date_time": {
                "start_date": start_date,
                "start_time": start_time,
                "filter_type": filter_type
            },
            "granularity": granularity
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                res = await client.post(f"{self.base_url}/heatmap", headers=self.headers, json=payload)
                data = res.json()
                if res.status_code == 200 and not data.get("error"):
                    return data.get("data", {}).get("activity_id")
                logger.error(f"FortyGuard heatmap error: {res.text}")
                return None
            except Exception as e:
                logger.error(f"FortyGuard heatmap request failed: {e}")
                return None

    async def start_satellite_segmentation(self, polygon: Any) -> Optional[str]:
        """POST /v1/satellite-segmentation -> activity_id"""
        payload = {
            "polygon_aoi": self._format_polygon_payload(polygon)
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                res = await client.post(f"{self.base_url}/satellite-segmentation", headers=self.headers, json=payload)
                data = res.json()
                if res.status_code == 200 and not data.get("error"):
                    return data.get("data", {}).get("activity_id")
                logger.error(f"FortyGuard satellite error: {res.text}")
                return None
            except Exception as e:
                logger.error(f"FortyGuard satellite request failed: {e}")
                return None

    async def start_streetview_segmentation(self, polygon: Any) -> Optional[str]:
        """POST /v1/streetview-segmentation -> activity_id"""
        payload = {
            "polygon_aoi": self._format_polygon_payload(polygon)
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                res = await client.post(f"{self.base_url}/streetview-segmentation", headers=self.headers, json=payload)
                data = res.json()
                if res.status_code == 200 and not data.get("error"):
                    return data.get("data", {}).get("activity_id")
                logger.error(f"FortyGuard streetview error: {res.text}")
                return None
            except Exception as e:
                logger.error(f"FortyGuard streetview request failed: {e}")
                return None

    async def start_environmental_params(self, polygon: Any, date: str = "2024-07-15") -> Optional[str]:
        """POST /v1/environmental-params -> activity_id"""
        payload = {
            "polygon_aoi": self._format_polygon_payload(polygon),
            "date": date
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                res = await client.post(f"{self.base_url}/environmental-params", headers=self.headers, json=payload)
                data = res.json()
                if res.status_code == 200 and not data.get("error"):
                    return data.get("data", {}).get("activity_id")
                logger.error(f"FortyGuard env error: {res.text}")
                return None
            except Exception as e:
                logger.error(f"FortyGuard env request failed: {e}")
                return None

    async def check_status(self, activity_id: str) -> Dict[str, Any]:
        """GET /v1/status/{activity_id}"""
        async with httpx.AsyncClient(timeout=20.0) as client:
            try:
                res = await client.get(f"{self.base_url}/status/{activity_id}", headers=self.headers)
                return res.json()
            except Exception as e:
                logger.error(f"FortyGuard status check failed: {e}")
                return {"error": True, "message": str(e)}

    async def check_credits(self) -> Dict[str, Any]:
        """GET /v1/credits"""
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                res = await client.get(f"{self.base_url}/credits", headers=self.headers)
                return res.json()
            except Exception as e:
                logger.error(f"FortyGuard credits check failed: {e}")
                return {"error": True, "message": str(e)}
