import uuid

from sqlalchemy.orm import Session

from app.models.concept import Concept
from app.schemas.progress import (
    ConceptMasteryResponse,
    EvaluationResultCreateRequest,
    EvaluationResultResponse,
    SessionResponse,
    SessionUpdateRequest,
)
from app.services.mastery_service import MasteryService
from app.services.session_service import SessionService


class EvaluationService:
    """Persist evaluated module outcomes and update concept mastery."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.session_service = SessionService(db)
        self.mastery_service = MasteryService(db)

    def record_evaluation(
        self,
        user_id: uuid.UUID,
        session_id: uuid.UUID,
        payload: EvaluationResultCreateRequest,
    ) -> EvaluationResultResponse:
        updated_session = self.session_service.update_session(
            user_id=user_id,
            session_id=session_id,
            payload=SessionUpdateRequest(
                status="completed" if payload.mark_completed else None,
                score=payload.score,
                duration_sec=payload.duration_sec,
                state_json={"last_evaluation": payload.indicators},
            ),
        )

        mastery_resp: ConceptMasteryResponse | None = None
        if updated_session.concept_id is not None:
            concept = self.db.get(Concept, updated_session.concept_id)
            if concept is not None:
                mastery = self.mastery_service.update_concept_mastery(
                    user_id=user_id,
                    concept_id=concept.id,
                    module=updated_session.module,
                    evaluated_score=payload.score,
                    indicators=payload.indicators,
                )
                mastery_resp = ConceptMasteryResponse(
                    concept_slug=concept.slug,
                    concept_title=concept.title,
                    domain=concept.domain,
                    mastery_score=mastery.mastery_score,
                    attempts_count=mastery.attempts_count,
                    last_module=mastery.last_module,
                    indicators_json=mastery.indicators_json or {},
                    updated_at=mastery.updated_at,
                )

        return EvaluationResultResponse(
            session=SessionResponse.model_validate(updated_session),
            mastery=mastery_resp,
        )
