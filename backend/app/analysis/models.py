from pydantic import BaseModel
from typing import Optional, List, Union
from uuid import UUID
from datetime import datetime

class AnalysisStartRequest(BaseModel):
    project_name: str
    polygon_aoi: dict
    target_date: Optional[Union[datetime, str]] = None
    granularity: Optional[Union[int, str]] = 100

class AnalysisStartResponse(BaseModel):
    job_id: Union[UUID, str]
    status: str
    estimated_duration_sec: int

class AnalysisStatusResponse(BaseModel):
    job_id: Union[UUID, str]
    stage: str
    progress_percentage: int
    errors: List[str]
