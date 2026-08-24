from sqlalchemy import Column, String, Float, Boolean, ForeignKey, JSON, Enum, DateTime, Text
from sqlalchemy.orm import declarative_base
import uuid
import datetime
import enum

from app.config import settings

Base = declarative_base()

# Use UUID as string for SQLite compatibility
_is_sqlite = settings.DATABASE_URL.startswith("sqlite")

if _is_sqlite:
    UUIDColumn = lambda **kw: Column(String(36), default=lambda: str(uuid.uuid4()), **kw)
    GeometryColumn = lambda *args, **kw: Column(Text, **{k: v for k, v in kw.items() if k != 'comment'})
else:
    from sqlalchemy.dialects.postgresql import UUID as PG_UUID
    from geoalchemy2 import Geometry
    UUIDColumn = lambda **kw: Column(PG_UUID(as_uuid=True), default=uuid.uuid4, **kw)
    GeometryColumn = lambda geom_type, srid=4326, **kw: Column(Geometry(geom_type, srid=srid), **kw)


class RoleEnum(enum.Enum):
    municipality = "municipality"
    esg = "esg"
    consultant = "consultant"

class JobStatusEnum(enum.Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    SPATIAL_OPTIMIZATION = "SPATIAL_OPTIMIZATION"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class ActivityTypeEnum(enum.Enum):
    HEATMAP = "HEATMAP"
    SATELLITE = "SATELLITE"
    STREETVIEW = "STREETVIEW"
    ENVIRONMENTAL = "ENVIRONMENTAL"

class SurfaceTypeEnum(enum.Enum):
    asphalt = "asphalt"
    concrete = "concrete"
    green = "green"
    water = "water"
    building = "building"

class User(Base):
    __tablename__ = "users"
    id = UUIDColumn(primary_key=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(Enum(RoleEnum))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AOIJob(Base):
    __tablename__ = "aoi_jobs"
    id = UUIDColumn(primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id"))
    project_name = Column(String)
    polygon = Column(Text)  # GeoJSON string in dev mode, Geometry in prod
    status = Column(Enum(JobStatusEnum), default=JobStatusEnum.PENDING)
    target_date = Column(DateTime)
    granularity = Column(Float)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class FortyGuardActivity(Base):
    __tablename__ = "fortyguard_activities"
    id = UUIDColumn(primary_key=True)
    job_id = Column(String(36), ForeignKey("aoi_jobs.id"))
    activity_type = Column(Enum(ActivityTypeEnum))
    fortyguard_activity_id = Column(String)
    status = Column(String)
    raw_geojson = Column(JSON)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class MicroCell(Base):
    __tablename__ = "micro_cells"
    id = UUIDColumn(primary_key=True)
    job_id = Column(String(36), ForeignKey("aoi_jobs.id"))
    geometry = Column(Text)  # GeoJSON string in dev mode
    temperature = Column(Float)
    surface_type = Column(Enum(SurfaceTypeEnum))
    shade_ratio = Column(Float)
    pedestrian_exposure = Column(Float)
    is_plantable = Column(Boolean)
    priority_score = Column(Float, nullable=True)
    marginal_cooling_delta = Column(Float, nullable=True)

class Species(Base):
    __tablename__ = "species"
    id = Column(String, primary_key=True)
    name = Column(String)
    canopy_area_m2 = Column(Float)
    etf_coefficient = Column(Float)
    cost_usd = Column(Float)
    max_height_m = Column(Float)

class ApprovedPlan(Base):
    __tablename__ = "approved_plans"
    id = UUIDColumn(primary_key=True)
    job_id = Column(String(36), ForeignKey("aoi_jobs.id"))
    user_id = Column(String(36), ForeignKey("users.id"))
    tree_count = Column(Float)
    species_id = Column(String, ForeignKey("species.id"))
    budget_usd = Column(Float)
    cooling_metrics = Column(JSON)
    plant_locations = Column(JSON)
    approved_at = Column(DateTime, default=datetime.datetime.utcnow)
