import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.concept import Concept
from app.models.mastery import ConceptMastery
from app.models.session import LearningSession
from app.schemas.progress import (
    ConceptMasteryResponse,
    ProgressSummaryResponse,
    RecommendationItem,
)

MODULE_ORDER = ["investigate", "what_if", "explore", "lab", "construct"]

CONCEPT_RECOMMENDED_MODULE = {
    "production-outage": "investigate",
    "gravity-motion": "what_if",
    "network-reliability": "what_if",
    "ohms-law": "lab",
    "electric-motor": "explore",
}


class MasteryService:
    """Tracks measurable concept mastery, dashboard summaries, and recommendations."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def update_concept_mastery(
        self,
        *,
        user_id: uuid.UUID,
        concept_id: uuid.UUID,
        module: str,
        evaluated_score: float,
        indicators: dict[str, Any],
    ) -> ConceptMastery:
        """Incrementally update mastery from measured evaluation indicators."""
        record = self.db.scalar(
            select(ConceptMastery).where(
                ConceptMastery.user_id == user_id,
                ConceptMastery.concept_id == concept_id,
            )
        )

        clamped_score = max(0.0, min(100.0, float(evaluated_score)))
        if record is None:
            # First evaluated attempt weights 60% of initial mastery so one lucky try != 100%
            initial_mastery = round(clamped_score * 0.6, 2)
            record = ConceptMastery(
                user_id=user_id,
                concept_id=concept_id,
                mastery_score=initial_mastery,
                attempts_count=1,
                last_module=module,
                indicators_json={"modules": [module], "latest": indicators},
            )
            self.db.add(record)
        else:
            record.attempts_count += 1
            record.last_module = module
            # Weighted moving average toward demonstrated score + small cross-module bonus
            existing_modules = set((record.indicators_json or {}).get("modules", []))
            existing_modules.add(module)
            blended = record.mastery_score * 0.45 + clamped_score * 0.55
            if len(existing_modules) > 1:
                blended = min(100.0, blended + 4.0)
            record.mastery_score = round(min(100.0, blended), 2)
            record.indicators_json = {
                "modules": sorted(existing_modules),
                "latest": indicators,
            }

        self.db.commit()
        self.db.refresh(record)
        return record

    def get_summary(self, user_id: uuid.UUID) -> ProgressSummaryResponse:
        sessions = self.db.scalars(
            select(LearningSession).where(LearningSession.user_id == user_id)
        ).all()

        total_sessions = len(sessions)
        completed_sessions = sum(1 for s in sessions if s.status == "completed")
        module_counts = {mod: 0 for mod in MODULE_ORDER}
        for s in sessions:
            module_counts[s.module] = module_counts.get(s.module, 0) + 1

        mastery_rows = self.db.scalars(
            select(ConceptMastery).where(ConceptMastery.user_id == user_id)
        ).all()
        evaluated_concepts = len(mastery_rows)
        avg_mastery = (
            round(sum(m.mastery_score for m in mastery_rows) / evaluated_concepts, 2)
            if evaluated_concepts
            else 0.0
        )
        total_concepts = self.db.scalar(select(func.count()).select_from(Concept)) or 0

        return ProgressSummaryResponse(
            total_sessions=total_sessions,
            completed_sessions=completed_sessions,
            average_mastery=avg_mastery,
            evaluated_concepts=evaluated_concepts,
            total_concepts=int(total_concepts),
            module_counts=module_counts,
        )

    def get_mastery_list(self, user_id: uuid.UUID) -> list[ConceptMasteryResponse]:
        rows = self.db.execute(
            select(ConceptMastery, Concept)
            .join(Concept, ConceptMastery.concept_id == Concept.id)
            .where(ConceptMastery.user_id == user_id)
            .order_by(ConceptMastery.mastery_score.desc())
        ).all()
        return [
            ConceptMasteryResponse(
                concept_slug=concept.slug,
                concept_title=concept.title,
                domain=concept.domain,
                mastery_score=mastery.mastery_score,
                attempts_count=mastery.attempts_count,
                last_module=mastery.last_module,
                indicators_json=mastery.indicators_json or {},
                updated_at=mastery.updated_at,
            )
            for mastery, concept in rows
        ]

    def get_recommendations(self, user_id: uuid.UUID) -> list[RecommendationItem]:
        concepts = self.db.scalars(select(Concept)).all()
        mastery_by_concept = {
            m.concept_id: m.mastery_score
            for m in self.db.scalars(
                select(ConceptMastery).where(ConceptMastery.user_id == user_id)
            ).all()
        }

        items: list[RecommendationItem] = []
        for concept in concepts:
            score = mastery_by_concept.get(concept.id, 0.0)
            recommended_module = CONCEPT_RECOMMENDED_MODULE.get(concept.slug, "investigate")
            reason = (
                "Start building baseline evidence in this concept."
                if score == 0.0
                else "Continue practicing across connected modules to raise mastery."
            )
            items.append(
                RecommendationItem(
                    concept_slug=concept.slug,
                    concept_title=concept.title,
                    recommended_module=recommended_module,
                    reason=reason,
                    current_mastery=score,
                )
            )

        items.sort(key=lambda item: item.current_mastery)
        return items
