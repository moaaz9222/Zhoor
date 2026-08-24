import asyncio
from sqlalchemy import select
from app.db.session import async_session
from app.db.models import Species, User, RoleEnum
from app.auth.utils import hash_password

SPECIES_DATA = [
    {"id": "acacia_tortilis", "name": "Acacia Tortilis", "canopy_area_m2": 25.0, "etf_coefficient": 0.6, "cost_usd": 150.0, "max_height_m": 8.0},
    {"id": "prosopis_cineraria", "name": "Ghaf Tree", "canopy_area_m2": 30.0, "etf_coefficient": 0.65, "cost_usd": 200.0, "max_height_m": 10.0},
    {"id": "ziziphus_spina_christi", "name": "Sidr Tree", "canopy_area_m2": 20.0, "etf_coefficient": 0.55, "cost_usd": 120.0, "max_height_m": 7.0},
    {"id": "phoenix_dactylifera", "name": "Date Palm", "canopy_area_m2": 15.0, "etf_coefficient": 0.4, "cost_usd": 300.0, "max_height_m": 15.0},
    {"id": "ficus_religiosa", "name": "Sacred Fig", "canopy_area_m2": 50.0, "etf_coefficient": 0.75, "cost_usd": 250.0, "max_height_m": 20.0},
    {"id": "delonix_regia", "name": "Flamboyant", "canopy_area_m2": 40.0, "etf_coefficient": 0.7, "cost_usd": 180.0, "max_height_m": 12.0},
]

DEMO_USERS = [
    {"email": "admin@urbancool.ai", "password": "password123", "role": RoleEnum.municipality},
    {"email": "esg@urbancool.ai", "password": "password123", "role": RoleEnum.esg},
    {"email": "consultant@urbancool.ai", "password": "password123", "role": RoleEnum.consultant},
]

async def seed_species():
    """Seed species table if empty. Safe to call multiple times."""
    async with async_session() as session:
        result = await session.execute(select(Species).limit(1))
        if not result.scalars().first():
            for data in SPECIES_DATA:
                session.add(Species(**data))
            await session.commit()

async def seed_users():
    """Seed demo users if not present."""
    async with async_session() as session:
        for u in DEMO_USERS:
            res = await session.execute(select(User).filter(User.email == u["email"]))
            if not res.scalars().first():
                user_obj = User(
                    email=u["email"],
                    hashed_password=hash_password(u["password"]),
                    role=u["role"]
                )
                session.add(user_obj)
        await session.commit()

async def seed_all():
    await seed_species()
    await seed_users()

if __name__ == "__main__":
    asyncio.run(seed_all())
