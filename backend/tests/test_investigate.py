from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401
from app.core.database import Base, create_db_engine, get_db
from app.main import app as fastapi_app


@pytest.fixture()
def auth_client(tmp_path) -> Generator[tuple[TestClient, dict[str, str]], None, None]:
    db_file = tmp_path / "test_investigate.db"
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
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "email": "investigator@blackbox.edu",
                "username": "investigator_01",
                "password": "password123",
                "full_name": "Investigator One",
            },
        )
        token = reg.json()["access_token"]
        yield client, {"Authorization": f"Bearer {token}"}
    fastapi_app.dependency_overrides.clear()
    test_engine.dispose()


def test_investigate_requires_auth(auth_client: tuple[TestClient, dict[str, str]]) -> None:
    client, _ = auth_client
    assert client.get("/api/v1/investigate/scenarios").status_code == 401
    assert client.get("/api/v1/investigate/scenarios/prod-checkout-outage-01").status_code == 401


def test_investigate_end_to_end_correct_diagnosis(
    auth_client: tuple[TestClient, dict[str, str]]
) -> None:
    client, headers = auth_client

    scenarios = client.get("/api/v1/investigate/scenarios", headers=headers)
    assert scenarios.status_code == 200
    assert any(s["id"] == "prod-checkout-outage-01" for s in scenarios.json())

    detail = client.get("/api/v1/investigate/scenarios/prod-checkout-outage-01", headers=headers)
    assert detail.status_code == 200
    detail_json = detail.json()
    assert "correct_root_cause_key" not in detail_json
    assert len(detail_json["logs"]) >= 6
    assert len(detail_json["alerts"]) >= 3

    explain = client.post(
        "/api/v1/investigate/scenarios/prod-checkout-outage-01/explain",
        headers=headers,
    )
    assert explain.status_code == 200
    assert len(explain.json()["investigation_tips"]) == 3

    sess = client.post(
        "/api/v1/sessions",
        headers=headers,
        json={
            "module": "investigate",
            "scenario_key": "prod-checkout-outage-01",
            "concept_slug": "production-outage",
        },
    )
    assert sess.status_code == 201
    session_id = sess.json()["id"]

    hint = client.post(
        f"/api/v1/investigate/sessions/{session_id}/hint",
        headers=headers,
        json={"collected_evidence_ids": ["LOG-03"], "hypothesis": "", "hints_used_so_far": 0},
    )
    assert hint.status_code == 200
    assert "LOG-05" in hint.json()["suggested_focus"]

    submit = client.post(
        f"/api/v1/investigate/sessions/{session_id}/submit",
        headers=headers,
        json={
            "collected_evidence_ids": ["LOG-03", "LOG-05", "LOG-06", "ALT-102"],
            "hypothesis": (
                "Release v2.14.8 introduced an unindexed order_audit query in checkout "
                "transactions, exhausting all 100 primary-db connection pool slots."
            ),
            "root_cause_key": "db_pool_exhaustion_v2_14_8",
            "hints_used": 1,
            "duration_sec": 180,
        },
    )
    assert submit.status_code == 200
    data = submit.json()
    assert data["evaluation"]["root_cause_correct"] is True
    assert data["evaluation"]["evidence_score"] == 50.0
    assert data["evaluation"]["root_cause_score"] == 40.0
    assert data["evaluation"]["hint_penalty"] == 3.0
    assert data["evaluation"]["total_score"] >= 90.0
    assert data["mastery_score"] is not None
    assert len(data["report"]["remediation_steps"]) >= 3


def test_investigate_flags_incorrect_assumptions_and_red_herrings(
    auth_client: tuple[TestClient, dict[str, str]]
) -> None:
    client, headers = auth_client
    sess = client.post(
        "/api/v1/sessions",
        headers=headers,
        json={
            "module": "investigate",
            "scenario_key": "prod-checkout-outage-01",
            "concept_slug": "production-outage",
        },
    )
    session_id = sess.json()["id"]

    submit = client.post(
        f"/api/v1/investigate/sessions/{session_id}/submit",
        headers=headers,
        json={
            "collected_evidence_ids": ["LOG-01", "ALT-104"],
            "hypothesis": "The CDN cache purge caused all origin requests to fail.",
            "root_cause_key": "cdn_cache_purge_overload",
            "hints_used": 0,
            "duration_sec": 60,
        },
    )
    assert submit.status_code == 200
    data = submit.json()
    assert data["evaluation"]["root_cause_correct"] is False
    assert set(data["evaluation"]["red_herrings_selected"]) == {"LOG-01", "ALT-104"}
    assert data["evaluation"]["total_score"] < 20.0
    assert "LOG-01" in data["report"]["incorrect_assumptions_analysis"]
