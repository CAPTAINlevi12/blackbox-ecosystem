from collections.abc import Generator
from pydantic import BaseModel
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401
from app.core.database import Base, create_db_engine, get_db
from app.core.security import hash_password, verify_password
from app.main import app as fastapi_app
from app.services.ai_service import AIService


@pytest.fixture()
def db_client(tmp_path) -> Generator[TestClient, None, None]:
    db_file = tmp_path / "test_blackbox.db"
    test_engine = create_db_engine(f"sqlite:///{db_file}")
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db() -> Generator[Session, None, None]:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    fastapi_app.dependency_overrides[get_db] = override_get_db
    with TestClient(fastapi_app) as client:
        yield client
    fastapi_app.dependency_overrides.clear()
    test_engine.dispose()


def test_password_hashing_roundtrip() -> None:
    hashed = hash_password("super-secret-123")
    assert hashed != "super-secret-123"
    assert verify_password("super-secret-123", hashed) is True
    assert verify_password("wrong-password", hashed) is False


def test_protected_routes_require_auth(db_client: TestClient) -> None:
    assert db_client.get("/api/v1/auth/me").status_code == 401
    assert db_client.get("/api/v1/progress/summary").status_code == 401
    assert db_client.patch("/api/v1/users/me", json={"full_name": "X"}).status_code == 401
    assert db_client.get("/api/v1/ai/status").status_code == 401


def test_register_login_profile_and_progress_flow(db_client: TestClient) -> None:
    # 1. Register
    reg_resp = db_client.post(
        "/api/v1/auth/register",
        json={
            "email": "alice@blackbox.edu",
            "username": "alice_dev",
            "password": "password123",
            "full_name": "Alice Tester",
            "learning_level": "Beginner",
        },
    )
    assert reg_resp.status_code == 201
    reg_data = reg_resp.json()
    assert reg_data["token_type"] == "bearer"
    assert reg_data["user"]["email"] == "alice@blackbox.edu"
    token = reg_data["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Duplicate email fails with 409
    dup_resp = db_client.post(
        "/api/v1/auth/register",
        json={
            "email": "alice@blackbox.edu",
            "username": "alice_2",
            "password": "password123",
            "full_name": "Alice Two",
        },
    )
    assert dup_resp.status_code == 409
    assert dup_resp.json()["error"]["code"] == "USER_ALREADY_EXISTS"

    # 2. Login with wrong password fails
    bad_login = db_client.post(
        "/api/v1/auth/login",
        json={"email": "alice@blackbox.edu", "password": "wrong"},
    )
    assert bad_login.status_code == 401

    # 3. Login with valid password succeeds
    login_resp = db_client.post(
        "/api/v1/auth/login",
        json={"email": "alice@blackbox.edu", "password": "password123"},
    )
    assert login_resp.status_code == 200
    assert login_resp.json()["user"]["username"] == "alice_dev"

    # 4. Fetch & update profile
    me_resp = db_client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["learning_level"] == "Beginner"

    patch_resp = db_client.patch(
        "/api/v1/users/me",
        headers=headers,
        json={"full_name": "Alice Updated", "learning_level": "Advanced"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["full_name"] == "Alice Updated"
    assert patch_resp.json()["learning_level"] == "Advanced"

    # 5. Start session -> log simulation run -> submit evaluation -> check history & mastery
    sess_resp = db_client.post(
        "/api/v1/sessions",
        headers=headers,
        json={
            "module": "what_if",
            "scenario_key": "ohms-law-sweep",
            "concept_slug": "ohms-law",
            "state_json": {"voltage": 12},
        },
    )
    assert sess_resp.status_code == 201
    session_id = sess_resp.json()["id"]

    run_resp = db_client.post(
        f"/api/v1/sessions/{session_id}/runs",
        headers=headers,
        json={"inputs_json": {"voltage": 12, "resistance": 4}, "outputs_json": {"current": 3}},
    )
    assert run_resp.status_code == 201
    assert run_resp.json()["outputs_json"]["current"] == 3

    eval_resp = db_client.post(
        f"/api/v1/sessions/{session_id}/evaluations",
        headers=headers,
        json={
            "score": 80.0,
            "indicators": {"variables_explored": 3, "quiz_correct": True},
            "mark_completed": True,
            "duration_sec": 95,
        },
    )
    assert eval_resp.status_code == 200
    eval_data = eval_resp.json()
    assert eval_data["session"]["status"] == "completed"
    # First attempt intentionally scales mastery (80 * 0.6 = 48.0) instead of jumping to 100%
    assert eval_data["mastery"]["mastery_score"] == 48.0

    # 6. Summary, mastery, recommendations, and history
    summary = db_client.get("/api/v1/progress/summary", headers=headers).json()
    assert summary["total_sessions"] == 1
    assert summary["completed_sessions"] == 1
    assert summary["evaluated_concepts"] == 1
    assert summary["average_mastery"] == 48.0

    mastery_list = db_client.get("/api/v1/progress/mastery", headers=headers).json()
    assert len(mastery_list) == 1
    assert mastery_list[0]["concept_slug"] == "ohms-law"

    history = db_client.get("/api/v1/progress/history", headers=headers).json()
    assert history["total"] == 1
    assert history["items"][0]["scenario_key"] == "ohms-law-sweep"

    recs = db_client.get("/api/v1/progress/recommendations", headers=headers).json()
    assert len(recs) >= 5

    ai_status = db_client.get("/api/v1/ai/status", headers=headers)
    assert ai_status.status_code == 200
    assert "api_key" not in ai_status.json()


def test_ai_service_fallback_when_unconfigured(monkeypatch) -> None:
    class DemoSchema(BaseModel):
        hint: str

    ai = AIService()
    monkeypatch.setattr(ai._settings, "gemini_api_key", "")
    assert ai.is_configured is False

    text, used_fallback = ai.generate_text(
        system_instruction="Coach",
        prompt="Explain",
        fallback_text="Deterministic fallback explanation",
    )
    assert used_fallback is True
    assert text == "Deterministic fallback explanation"

    parsed, used_struct_fallback = ai.generate_structured(
        system_instruction="Coach",
        prompt="Hint",
        response_schema=DemoSchema,
        fallback_factory=lambda: DemoSchema(hint="Check voltage divider logs"),
    )
    assert used_struct_fallback is True
    assert parsed.hint == "Check voltage divider logs"
