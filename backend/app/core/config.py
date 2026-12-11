from functools import lru_cache
import secrets
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env file."""

    app_name: str = "BLACKBOX Ecosystem API"
    app_env: str = "development"
    app_version: str = "0.1.0"
    api_v1_prefix: str = "/api/v1"

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/blackbox"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    jwt_secret_key: str = ""
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    ai_timeout_seconds: float = 15.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse comma-separated CORS origins cleanly."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def effective_jwt_secret(self) -> str:
        """Return configured JWT secret or an ephemeral dev-only key."""
        if self.jwt_secret_key and self.jwt_secret_key != "replace-with-a-secure-random-secret":
            return self.jwt_secret_key
        if self.app_env.lower() == "production":
            raise RuntimeError("JWT_SECRET_KEY must be set in production")
        return _DEV_EPHEMERAL_SECRET


_DEV_EPHEMERAL_SECRET = secrets.token_urlsafe(32)


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
