from datetime import datetime
from typing import Any, Literal
import uuid

from pydantic import BaseModel, ConfigDict, Field

ModuleType = Literal["investigate", "what_if", "explore", "lab", "construct"]
SessionStatus = Literal["in_progress", "completed", "abandoned"]


class SessionCreateRequest(BaseModel):
    module: ModuleType
    scenario_key: str = Field(default="default", max_length=120)
    concept_slug: str | None = Field(default=None, max_length=80)
    state_json: dict[str, Any] = Field(default_factory=dict)


class SessionUpdateRequest(BaseModel):
    status: SessionStatus | None = None
    state_json: dict[str, Any] | None = None
    score: float | None = Field(default=None, ge=0.0, le=100.0)
    duration_sec: int | None = Field(default=None, ge=0)


class SessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    concept_id: uuid.UUID | None
    module: str
    scenario_key: str
    status: str
    state_json: dict[str, Any]
    score: float | None
    duration_sec: int
    started_at: datetime
    completed_at: datetime | None


class SimulationRunCreateRequest(BaseModel):
    inputs_json: dict[str, Any] = Field(default_factory=dict)
    outputs_json: dict[str, Any] = Field(default_factory=dict)


class SimulationRunResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    session_id: uuid.UUID
    module: str
    inputs_json: dict[str, Any]
    outputs_json: dict[str, Any]
    created_at: datetime


class EvaluationResultCreateRequest(BaseModel):
    score: float = Field(ge=0.0, le=100.0)
    indicators: dict[str, Any] = Field(default_factory=dict)
    mark_completed: bool = True
    duration_sec: int | None = Field(default=None, ge=0)


class ConceptMasteryResponse(BaseModel):
    concept_slug: str
    concept_title: str
    domain: str
    mastery_score: float
    attempts_count: int
    last_module: str | None
    indicators_json: dict[str, Any]
    updated_at: datetime


class EvaluationResultResponse(BaseModel):
    session: SessionResponse
    mastery: ConceptMasteryResponse | None = None


class ActivityHistoryItem(BaseModel):
    id: uuid.UUID
    module: str
    scenario_key: str
    status: str
    score: float | None
    duration_sec: int
    concept_slug: str | None
    started_at: datetime
    completed_at: datetime | None


class ActivityHistoryResponse(BaseModel):
    items: list[ActivityHistoryItem]
    total: int


class ProgressSummaryResponse(BaseModel):
    total_sessions: int
    completed_sessions: int
    average_mastery: float
    evaluated_concepts: int
    total_concepts: int
    module_counts: dict[str, int]


class RecommendationItem(BaseModel):
    concept_slug: str
    concept_title: str
    recommended_module: str
    reason: str
    current_mastery: float


class AIStatusResponse(BaseModel):
    configured: bool
    model: str
