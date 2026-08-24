from pydantic import BaseModel
from typing import Optional, Union
from uuid import UUID

class SimulationRequest(BaseModel):
    job_id: Optional[Union[UUID, str]] = "default"
    tree_count: Optional[int] = 100
    species_id: Optional[str] = "acacia_tortilis"
    budget_usd: Optional[float] = 25000.0

class CoolingMetrics(BaseModel):
    average_temperature_reduction_celsius: float
    max_localized_cooling_celsius: float
    thermal_comfort_improvement_pct: float
    estimated_annual_energy_savings_usd: float

class SimulationResponse(BaseModel):
    cooling_metrics: CoolingMetrics
    optimized_plant_locations: dict
