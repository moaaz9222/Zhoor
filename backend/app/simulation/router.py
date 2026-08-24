from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Union, List, Dict, Any
from uuid import UUID
from app.simulation.models import SimulationRequest, SimulationResponse, CoolingMetrics
from app.simulation.physics import CoolingSimulator
from app.ai.gemini_advisor import generate_ai_insights
import random

router = APIRouter(prefix="/api/v1/simulation", tags=["simulation"])
simulator = CoolingSimulator()

# Comprehensive species catalog including US & Native Urban Trees
SPECIES_MAP = {
    "oak_quercus": {"name": "Northern Red Oak (Quercus rubra)", "canopy": 45.0, "etf": 0.75, "cost": 220.0},
    "maple_acer": {"name": "Sugar Maple (Acer saccharum)", "canopy": 40.0, "etf": 0.72, "cost": 195.0},
    "elm_ulmus": {"name": "American Elm (Ulmus americana)", "canopy": 55.0, "etf": 0.78, "cost": 250.0},
    "honey_locust": {"name": "Honey Locust (Gleditsia)", "canopy": 30.0, "etf": 0.65, "cost": 160.0},
    "sycamore": {"name": "American Sycamore (Platanus)", "canopy": 60.0, "etf": 0.80, "cost": 280.0},
    "pine_pinus": {"name": "Eastern White Pine (Pinus strobus)", "canopy": 25.0, "etf": 0.50, "cost": 140.0},
    # Backward compatibility
    "acacia_tortilis": {"name": "Northern Red Oak (US Urban)", "canopy": 45.0, "etf": 0.75, "cost": 220.0},
    "prosopis_cineraria": {"name": "American Elm (High Canopy)", "canopy": 55.0, "etf": 0.78, "cost": 250.0},
    "ziziphus_spina_christi": {"name": "Honey Locust (Urban Hardy)", "canopy": 30.0, "etf": 0.65, "cost": 160.0},
}

class AIInsightsRequest(BaseModel):
    project_name: Optional[str] = "Manhattan District Cooling"
    location: Optional[str] = "Lower Manhattan, New York, USA"
    tree_count: int = 150
    species_id: str = "oak_quercus"
    budget_usd: float = 33000.0
    cooling_delta_celsius: float = 2.4
    comfort_improvement_pct: float = 42.0
    energy_savings_usd: float = 21500.0

@router.post("/simulate", response_model=SimulationResponse)
async def simulate(req: SimulationRequest):
    species_info = SPECIES_MAP.get(req.species_id, SPECIES_MAP["oak_quercus"])
    
    # Calculate physics metrics
    trees_count = max(1, req.tree_count or 100)
    avg_delta_t = simulator.compute_delta_t(
        tree_count=min(3, max(1, trees_count // 50)),
        canopy_area=species_info["canopy"],
        etf=species_info["etf"],
        t_surface=48.6,
        t_ambient=34.5
    )
    # Density and canopy coverage multiplier
    density_factor = min(2.8, 0.85 + (trees_count / 180.0))
    avg_delta_t = round(avg_delta_t * density_factor, 2)
    max_delta_t = round(avg_delta_t * 1.65, 2)
    comfort_pct = simulator.compute_comfort_index(avg_delta_t)
    energy_savings = simulator.compute_energy_savings(avg_delta_t, trees_count)

    # Generate realistic GeoJSON planting clusters within Lower Manhattan, NY AOI
    # [-74.0170 to -74.0030, 40.7050 to 40.7180]
    features = []
    num_clusters = min(35, max(6, trees_count // 8))
    trees_per_cluster = max(1, trees_count // num_clusters)

    base_lng = -74.0100
    base_lat = 40.7115

    for i in range(num_clusters):
        offset_lng = (random.random() - 0.5) * 0.012
        offset_lat = (random.random() - 0.5) * 0.011
        cluster_delta = round(-1.0 * (avg_delta_t + (random.random() * 0.6)), 1)
        
        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [round(base_lng + offset_lng, 5), round(base_lat + offset_lat, 5)]
            },
            "properties": {
                "cluster_id": i + 1,
                "trees_in_cell": trees_per_cluster,
                "cell_delta_t": cluster_delta,
                "species": species_info["name"],
                "canopy_coverage_m2": round(trees_per_cluster * species_info["canopy"], 1)
            }
        })

    return {
        "cooling_metrics": {
            "average_temperature_reduction_celsius": avg_delta_t,
            "max_localized_cooling_celsius": max_delta_t,
            "thermal_comfort_improvement_pct": comfort_pct,
            "estimated_annual_energy_savings_usd": energy_savings
        },
        "optimized_plant_locations": {
            "type": "FeatureCollection",
            "features": features
        }
    }

@router.post("/ai-insights")
async def get_ai_insights(req: AIInsightsRequest):
    species_info = SPECIES_MAP.get(req.species_id, SPECIES_MAP["oak_quercus"])
    insights = await generate_ai_insights(
        project_name=req.project_name,
        location=req.location,
        tree_count=req.tree_count,
        species_name=species_info["name"],
        budget_usd=req.budget_usd,
        cooling_delta_celsius=req.cooling_delta_celsius,
        comfort_improvement_pct=req.comfort_improvement_pct,
        energy_savings_usd=req.energy_savings_usd
    )
    return insights
