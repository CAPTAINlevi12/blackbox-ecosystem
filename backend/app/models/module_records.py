import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base_types import JSONVariant, utcnow


class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    session_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("learning_sessions.id", ondelete="CASCADE"), index=True, nullable=False
    )
    module: Mapped[str] = mapped_column(String(32), nullable=False)
    inputs_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    outputs_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )

    session = relationship("LearningSession", back_populates="simulation_runs")


class InvestigationSubmission(Base):
    __tablename__ = "investigation_submissions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    session_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("learning_sessions.id", ondelete="CASCADE"), index=True, nullable=False
    )
    scenario_id: Mapped[str] = mapped_column(String(80), nullable=False)
    selected_evidence_ids: Mapped[list] = mapped_column(JSONVariant, default=list, nullable=False)
    hypothesis: Mapped[str] = mapped_column(Text, default="", nullable=False)
    root_cause_key: Mapped[str] = mapped_column(String(120), nullable=False)
    score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    ai_feedback_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )

    session = relationship("LearningSession", back_populates="investigation_submissions")


class ExploreCapture(Base):
    __tablename__ = "explore_captures"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    session_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("learning_sessions.id", ondelete="CASCADE"), index=True, nullable=False
    )
    detected_object: Mapped[str] = mapped_column(String(160), nullable=False)
    concepts_json: Mapped[list] = mapped_column(JSONVariant, default=list, nullable=False)
    quiz_results_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )

    session = relationship("LearningSession", back_populates="explore_captures")
