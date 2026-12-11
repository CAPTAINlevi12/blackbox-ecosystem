import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.concept import Concept
from app.models.session import LearningSession
from app.schemas.progress import ActivityHistoryItem, ActivityHistoryResponse


class HistoryService:
    """Query cross-module student activity and learning history."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def get_history(
        self,
        user_id: uuid.UUID,
        *,
        module: str | None = None,
        limit: int = 20,
        offset: int = 0,
    ) -> ActivityHistoryResponse:
        base_filter = [LearningSession.user_id == user_id]
        if module:
            base_filter.append(LearningSession.module == module)

        total = (
            self.db.scalar(
                select(func.count()).select_from(LearningSession).where(*base_filter)
            )
            or 0
        )

        rows = self.db.execute(
            select(LearningSession, Concept.slug)
            .outerjoin(Concept, LearningSession.concept_id == Concept.id)
            .where(*base_filter)
            .order_by(LearningSession.started_at.desc())
            .offset(offset)
            .limit(limit)
        ).all()

        items = [
            ActivityHistoryItem(
                id=session.id,
                module=session.module,
                scenario_key=session.scenario_key,
                status=session.status,
                score=session.score,
                duration_sec=session.duration_sec,
                concept_slug=concept_slug,
                started_at=session.started_at,
                completed_at=session.completed_at,
            )
            for session, concept_slug in rows
        ]

        return ActivityHistoryResponse(items=items, total=int(total))
