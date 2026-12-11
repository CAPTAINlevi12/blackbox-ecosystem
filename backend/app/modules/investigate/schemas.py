from typing import Literal
from pydantic import BaseModel, Field


Severity = Literal["INFO", "WARN", "ERROR", "CRITICAL"]


class ScenarioAlert(BaseModel):
    id: str
    timestamp: str
    severity: Severity
    service: str
    title: str
    message: str


class ScenarioLogEntry(BaseModel):
    id: str
    timestamp: str
    service: str
    severity: Severity
    message: str


class NetworkTimePoint(BaseModel):
    time: str
    requests_per_min: int
    error_rate_pct: float
    p95_latency_ms: int
    db_active_connections: int


class EndpointHealthSummary(BaseModel):
    endpoint: str
    service: str
    status: str
    error_rate_pct: float
    avg_latency_ms: int


class TimelineEvent(BaseModel):
    timestamp: str
    source: str
    event: str
    severity: Severity


class RootCauseOption(BaseModel):
    key: str
    label: str
    description: str


class InvestigateScenarioSummary(BaseModel):
    id: str
    title: str
    subtitle: str
    difficulty: str
    concept_slug: str
    estimated_minutes: int
    service_affected: str


class InvestigateScenarioDetail(InvestigateScenarioSummary):
    introduction: str
    objectives: list[str]
    alerts: list[ScenarioAlert]
    logs: list[ScenarioLogEntry]
    network_timeseries: list[NetworkTimePoint]
    endpoint_summaries: list[EndpointHealthSummary]
    timeline: list[TimelineEvent]
    root_cause_options: list[RootCauseOption]


class ExplainScenarioResponse(BaseModel):
    scenario_id: str
    explanation: str
    investigation_tips: list[str]
    used_fallback: bool


class HintRequest(BaseModel):
    collected_evidence_ids: list[str] = Field(default_factory=list)
    hypothesis: str = ""
    hints_used_so_far: int = Field(default=0, ge=0, le=10)


class HintResponse(BaseModel):
    hint: str
    suggested_focus: str
    used_fallback: bool


class InvestigationSubmitRequest(BaseModel):
    collected_evidence_ids: list[str] = Field(default_factory=list)
    hypothesis: str = Field(min_length=10, max_length=3000)
    root_cause_key: str = Field(min_length=1, max_length=120)
    hints_used: int = Field(default=0, ge=0, le=10)
    duration_sec: int = Field(default=0, ge=0)


class DeterministicEvaluationBreakdown(BaseModel):
    root_cause_correct: bool
    selected_root_cause_key: str
    expected_root_cause_key: str
    critical_evidence_found: list[str]
    critical_evidence_missed: list[str]
    red_herrings_selected: list[str]
    evidence_score: float
    root_cause_score: float
    hypothesis_score: float
    hint_penalty: float
    total_score: float


class AIIncidentReport(BaseModel):
    executive_summary: str
    evidence_assessment: str
    incorrect_assumptions_analysis: str
    correct_root_cause_explanation: str
    remediation_steps: list[str]
    performance_feedback: str


class InvestigationSubmitResponse(BaseModel):
    submission_id: str
    evaluation: DeterministicEvaluationBreakdown
    report: AIIncidentReport
    mastery_score: float | None = None
    used_fallback: bool
