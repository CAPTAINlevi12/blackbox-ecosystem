from fastapi import APIRouter, Response, status
from pydantic import BaseModel

from app.core.config import get_settings
from app.core.database import check_db_connection

router = APIRouter(tags=["health"])


class DatabaseHealth(BaseModel):
    connected: bool
    dialect: str
    error: str | None = None


class HealthResponse(BaseModel):
    status: str
    service: str
    environment: str
    version: str
    database: DatabaseHealth


@router.get("/health", response_model=HealthResponse, summary="Service and database health check")
def health_check() -> HealthResponse:
    """Verify API availability and live PostgreSQL connectivity."""
    settings = get_settings()
    connected, dialect, error = check_db_connection()
    return HealthResponse(
        status="ok" if connected else "degraded",
        service=settings.app_name,
        environment=settings.app_env,
        version=settings.app_version,
        database=DatabaseHealth(connected=connected, dialect=dialect, error=error),
    )


@router.get("/health/ready", response_model=HealthResponse, summary="Readiness probe")
def readiness_check(response: Response) -> HealthResponse:
    """Return HTTP 503 if the database is unreachable, otherwise HTTP 200."""
    payload = health_check()
    if not payload.database.connected:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return payload
