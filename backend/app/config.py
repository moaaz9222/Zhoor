from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./urbancool_dev.db"
    REDIS_URL: str = "redis://localhost:6379/0"
    FORTYGUARD_API_URL: str = "https://api.fortyguard.com/v1"
    FORTYGUARD_API_KEY: str = "e983b506118ca77b1a9a6af814000d05"
    JWT_SECRET_KEY: str = "dev-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_MINUTES: int = 60
    MAPBOX_TOKEN: str = "mapbox-token"
    USE_MOCK_FORTYGUARD: bool = False
    DEV_MODE: bool = True

    class Config:
        env_file = ".env"

settings = Settings()
