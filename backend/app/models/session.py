import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base_types import JSONVariant, utcnow


class LearningSession(Base):
    __tablename__ = "learning_sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    concept_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid, ForeignKey("concepts.id", ondelete="SET NULL"), index=True, nullable=True
    )
    module: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    scenario_key: Mapped[str] = mapped_column(String(120), default="default", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="in_progress", nullable=False)
    state_json: Mapped[dict] = mapped_column(JSONVariant, default=dict, nullable=False)
    score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    duration_sec: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    user = relationship("User", back_populates="sessions")
    concept = relationship("Concept", back_populates="sessions")
    simulation_runs = relationship(
        "SimulationRun", back_populates="session", cascade="all, delete-orphan"
    )
    investigation_submissions = relationship(
        "InvestigationSubmission", back_populates="session", cascade="all, delete-orphan"
    )
    explore_captures = relationship(
        "ExploreCapture", back_populates="session", cascade="all, delete-orphan"
    )
