from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import contextlib
from app.config import settings
from app.auth.router import router as auth_router
from app.analysis.router import router as analysis_router
from app.simulation.router import router as simulation_router
from app.export.router import router as export_router
from app.fortyguard.router import router as fortyguard_router

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.DEV_MODE:
        from app.db.session import init_db
        await init_db()
        from app.db.seed import seed_species
        await seed_species()
    yield

app = FastAPI(lifespan=lifespan, title="UrbanCool AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(analysis_router)
app.include_router(simulation_router)
app.include_router(export_router)
app.include_router(fortyguard_router)

@app.get("/health")
def health_check():
    return {"status": "ok", "fortyguard_live": True}
