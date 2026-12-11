import uuid
from typing import Any

from fastapi import status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.models.base_types import utcnow
from app.models.concept import Concept
from app.models.module_records import SimulationRun
from app.models.session import LearningSession
from app.schemas.progress import (
    SessionCreateRequest,
    SessionUpdateRequest,
    SimulationRunCreateRequest,
)


class SessionService:
    """Manage learning and simulation sessions across all BLACKBOX modules."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def start_session(self, user_id: uuid.UUID, payload: SessionCreateRequest) -> LearningSession:
        concept_id: uuid.UUID | None = None
        if payload.concept_slug:
            concept = self.db.scalar(
                select(Concept).where(Concept.slug == payload.concept_slug)
            )
            if concept is not None:
                concept_id = concept.id

        session = LearningSession(
            user_id=user_id,
            concept_id=concept_id,
            module=payload.module,
            scenario_key=payload.scenario_key,
            status="in_progress",
            state_json=payload.state_json,
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_user_session(self, user_id: uuid.UUID, session_id: uuid.UUID) -> LearningSession:
        session = self.db.get(LearningSession, session_id)
        if session is None or session.user_id != user_id:
            raise AppException(
                message="Learning session not found",
                code="SESSION_NOT_FOUND",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        return session

    def update_session(
        self, user_id: uuid.UUID, session_id: uuid.UUID, payload: SessionUpdateRequest
    ) -> LearningSession:
        session = self.get_user_session(user_id, session_id)

        if payload.state_json is not None:
            merged: dict[str, Any] = dict(session.state_json or {})
            merged.update(payload.state_json)
            session.state_json = merged
        if payload.score is not None:
            session.score = payload.score
        if payload.duration_sec is not None:
            session.duration_sec = payload.duration_sec
        if payload.status is not None:
            session.status = payload.status
            if payload.status == "completed" and session.completed_at is None:
                session.completed_at = utcnow()

        self.db.commit()
        self.db.refresh(session)
        return session

    def record_simulation_run(
        self,
        user_id: uuid.UUID,
        session_id: uuid.UUID,
        payload: SimulationRunCreateRequest,
    ) -> SimulationRun:
        session = self.get_user_session(user_id, session_id)
        run = SimulationRun(
            session_id=session.id,
            module=session.module,
            inputs_json=payload.inputs_json,
            outputs_json=payload.outputs_json,
        )
        self.db.add(run)
        self.db.commit()
        self.db.refresh(run)
        return run
