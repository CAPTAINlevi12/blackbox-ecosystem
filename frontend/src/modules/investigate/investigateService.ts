import { apiRequest } from "../../services/apiClient";

export type Severity = "INFO" | "WARN" | "ERROR" | "CRITICAL";

export interface ScenarioAlert {
  id: string;
  timestamp: string;
  severity: Severity;
  service: string;
  title: string;
  message: string;
}

export interface ScenarioLogEntry {
  id: string;
  timestamp: string;
  service: string;
  severity: Severity;
  message: string;
}

export interface NetworkTimePoint {
  time: string;
  requests_per_min: number;
  error_rate_pct: number;
  p95_latency_ms: number;
  db_active_connections: number;
}

export interface EndpointHealthSummary {
  endpoint: string;
  service: string;
  status: string;
  error_rate_pct: number;
  avg_latency_ms: number;
}

export interface TimelineEvent {
  timestamp: string;
  source: string;
  event: string;
  severity: Severity;
}

export interface RootCauseOption {
  key: string;
  label: string;
  description: string;
}

export interface InvestigateScenarioSummary {
  id: string;
  title: string;
  subtitle: string;
  difficulty: string;
  concept_slug: string;
  estimated_minutes: number;
  service_affected: string;
}

export interface InvestigateScenarioDetail extends InvestigateScenarioSummary {
  introduction: string;
  objectives: string[];
  alerts: ScenarioAlert[];
  logs: ScenarioLogEntry[];
  network_timeseries: NetworkTimePoint[];
  endpoint_summaries: EndpointHealthSummary[];
  timeline: TimelineEvent[];
  root_cause_options: RootCauseOption[];
}

export interface ExplainScenarioResponse {
  scenario_id: string;
  explanation: string;
  investigation_tips: string[];
  used_fallback: boolean;
}

export interface HintResponse {
  hint: string;
  suggested_focus: string;
  used_fallback: boolean;
}

export interface DeterministicEvaluationBreakdown {
  root_cause_correct: boolean;
  selected_root_cause_key: string;
  expected_root_cause_key: string;
  critical_evidence_found: string[];
  critical_evidence_missed: string[];
  red_herrings_selected: string[];
  evidence_score: number;
  root_cause_score: number;
  hypothesis_score: number;
  hint_penalty: number;
  total_score: number;
}

export interface AIIncidentReport {
  executive_summary: string;
  evidence_assessment: string;
  incorrect_assumptions_analysis: string;
  correct_root_cause_explanation: string;
  remediation_steps: string[];
  performance_feedback: string;
}

export interface InvestigationSubmitResponse {
  submission_id: string;
  evaluation: DeterministicEvaluationBreakdown;
  report: AIIncidentReport;
  mastery_score: number | null;
  used_fallback: boolean;
}

interface SessionCreated {
  id: string;
}

export function fetchInvestigateScenarios(): Promise<InvestigateScenarioSummary[]> {
  return apiRequest<InvestigateScenarioSummary[]>("/investigate/scenarios");
}

export function fetchInvestigateScenarioDetail(
  scenarioId: string
): Promise<InvestigateScenarioDetail> {
  return apiRequest<InvestigateScenarioDetail>(`/investigate/scenarios/${scenarioId}`);
}

export function startInvestigateSession(
  scenarioId: string,
  conceptSlug: string
): Promise<SessionCreated> {
  return apiRequest<SessionCreated>("/sessions", {
    method: "POST",
    body: JSON.stringify({
      module: "investigate",
      scenario_key: scenarioId,
      concept_slug: conceptSlug,
      state_json: { started_from: "investigate_workspace" },
    }),
  });
}

export function explainInvestigateScenario(
  scenarioId: string
): Promise<ExplainScenarioResponse> {
  return apiRequest<ExplainScenarioResponse>(`/investigate/scenarios/${scenarioId}/explain`, {
    method: "POST",
  });
}

export function requestInvestigationHint(
  sessionId: string,
  payload: {
    collected_evidence_ids: string[];
    hypothesis: string;
    hints_used_so_far: number;
  }
): Promise<HintResponse> {
  return apiRequest<HintResponse>(`/investigate/sessions/${sessionId}/hint`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitInvestigation(
  sessionId: string,
  payload: {
    collected_evidence_ids: string[];
    hypothesis: string;
    root_cause_key: string;
    hints_used: number;
    duration_sec: number;
  }
): Promise<InvestigationSubmitResponse> {
  return apiRequest<InvestigationSubmitResponse>(`/investigate/sessions/${sessionId}/submit`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
