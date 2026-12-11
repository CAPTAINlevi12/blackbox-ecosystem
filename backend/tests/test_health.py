import os
from fastapi.testclient import TestClient

from app.api.v1 import health as health_module
from app.core import database as database_module
from app.core.database import create_db_engine
from app.main import app

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["health"] == "/api/v1/health"


def test_security_and_cors_headers() -> None:
    response = client.get("/", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200
    assert response.headers.get("x-content-type-options") == "nosniff"
    assert response.headers.get("x-frame-options") == "DENY"
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_health_with_connected_database(monkeypatch) -> None:
    sqlite_engine = create_db_engine("sqlite:///:memory:")
    monkeypatch.setattr(
        health_module,
        "check_db_connection",
        lambda: database_module.check_db_connection(sqlite_engine),
    )
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"]["connected"] is True
    assert body["database"]["dialect"] == "sqlite"


def test_health_when_database_unreachable(monkeypatch) -> None:
    monkeypatch.setattr(
        health_module,
        "check_db_connection",
        lambda: (False, "postgresql", "OperationalError: connection refused"),
    )
    health_resp = client.get("/api/v1/health")
    assert health_resp.status_code == 200
    assert health_resp.json()["status"] == "degraded"
    assert health_resp.json()["database"]["connected"] is False

    ready_resp = client.get("/api/v1/health/ready")
    assert ready_resp.status_code == 503


def test_error_envelope_on_404() -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    body = response.json()
    assert "error" in body
    assert body["error"]["code"] == "HTTP_404"


def test_live_database_connection_check() -> None:
    """Verify check_db_connection runs cleanly against default or configured DB."""
    test_pg_url = os.getenv("TEST_POSTGRES_URL")
    if test_pg_url:
        pg_engine = create_db_engine(test_pg_url)
        connected, dialect, error = health_module.check_db_connection(pg_engine)
        assert dialect == "postgresql"
        assert connected is True, error
    else:
        response = client.get("/api/v1/health")
        assert response.status_code == 200
        assert response.json()["database"]["dialect"] == "postgresql"
