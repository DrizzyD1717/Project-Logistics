from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App settings, read from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    # Default is a local SQLite file, so no database server or Docker is needed.
    # To use PostgreSQL later, set DATABASE_URL in backend/.env, e.g.
    # postgresql+psycopg://dispatch:dispatch@localhost:5432/dispatch
    database_url: str = "sqlite:///./dispatch.db"
    # Comma-separated list of allowed browser origins.
    cors_origins: str = "http://localhost:3000"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
