import type {
  ExplainScenarioResponse,
  HintResponse,
  InvestigateScenarioDetail,
  InvestigationSubmitResponse,
} from "./investigateService";

interface LocalAnswerKey {
  criticalIds: string[];
  redHerringIds: string[];
  correctRootCauseKey: string;
  keywords: string[];
  explanation: string;
  remediation: string[];
}

export const PREVIEW_SCENARIOS: Record<string, InvestigateScenarioDetail> = {
  "prod-checkout-outage-01": {
    id: "prod-checkout-outage-01",
    title: "Production API & Checkout Outage",
    subtitle: "Incident INC-2048 · prod-us-east-1 suddenly stopped serving checkout traffic",
    difficulty: "Intermediate",
    concept_slug: "production-outage",
    estimated_minutes: 12,
    service_affected: "orders-api / primary-db",
    introduction:
      "At 14:01 UTC, the company's production e-commerce API suddenly became unavailable to customers. Payment checkouts began returning 504 Gateway Timeout and automated health probes started failing across all four API pods. Three operational changes occurred within the last 10 minutes—inspect the alerts, server logs, network summaries, and timeline to isolate what actually triggered the outage.",
    objectives: [
      "Filter and inspect server logs, system alerts, and network summaries.",
      "Pin at least 3 high-signal pieces of evidence while avoiding red herrings.",
      "Formulate a clear technical hypothesis explaining the causal chain.",
      "Identify the true root cause and generate your final incident report.",
    ],
    alerts: [
      {
        id: "ALT-101",
        timestamp: "14:01:15 UTC",
        severity: "CRITICAL",
        service: "orders-api",
        title: "Pod Health Probe Timeout",
        message: "4/4 pods failed HTTP GET /healthz within 5000ms threshold.",
      },
      {
        id: "ALT-102",
        timestamp: "14:01:18 UTC",
        severity: "CRITICAL",
        service: "primary-db",
        title: "PostgreSQL Connection Pool Exhausted",
        message: "Active connections reached 100/100 (100% saturation); new connections rejected.",
      },
      {
        id: "ALT-103",
        timestamp: "14:02:04 UTC",
        severity: "CRITICAL",
        service: "api-gateway",
        title: "504 Upstream Timeout Spike",
        message: "Error rate on POST /api/v1/checkout/confirm exceeded 94%.",
      },
      {
        id: "ALT-104",
        timestamp: "13:55:10 UTC",
        severity: "INFO",
        service: "analytics-replica",
        title: "Scheduled Snapshot Running",
        message: "Automated daily read-replica backup snap-8821 initiated (completed 13:57:40).",
      },
    ],
    logs: [
      {
        id: "LOG-01",
        timestamp: "13:52:08 UTC",
        service: "cdn-edge",
        severity: "INFO",
        message: "Cache purge completed for /assets/promo-banner.webp in 12ms (status 200).",
      },
      {
        id: "LOG-02",
        timestamp: "13:55:12 UTC",
        service: "analytics-replica",
        severity: "INFO",
        message: "Backup snapshot snap-8821 started; replica replication lag steady at 18ms.",
      },
      {
        id: "LOG-03",
        timestamp: "13:58:02 UTC",
        service: "orders-api",
        severity: "INFO",
        message:
          "Rolled out release v2.14.8 (commit 9f41c2a: 'Add unindexed order_audit lookup inside checkout transaction').",
      },
      {
        id: "LOG-04",
        timestamp: "13:59:19 UTC",
        service: "orders-api",
        severity: "WARN",
        message:
          "DBPoolWait: checkout worker waited 1420ms for connection from primary-db pool (68/100 active).",
      },
      {
        id: "LOG-05",
        timestamp: "14:00:44 UTC",
        service: "primary-db",
        severity: "ERROR",
        message:
          "FATAL: too many clients already — query 'SELECT * FROM order_audit WHERE merchant_ref=$1' holding open transaction >28s.",
      },
      {
        id: "LOG-06",
        timestamp: "14:01:12 UTC",
        service: "orders-api",
        severity: "CRITICAL",
        message:
          "Connection pool exhausted (100/100 leased); POST /checkout/confirm and /healthz blocking until 5000ms timeout.",
      },
      {
        id: "LOG-07",
        timestamp: "14:01:20 UTC",
        service: "api-gateway",
        severity: "ERROR",
        message: "Upstream orders-api:8080 marked unhealthy; returning HTTP 504 Gateway Timeout.",
      },
      {
        id: "LOG-08",
        timestamp: "14:01:45 UTC",
        service: "cdn-edge",
        severity: "INFO",
        message: "Static asset cache hit ratio 99.1%, 0 origin errors recorded.",
      },
    ],
    network_timeseries: [
      { time: "13:50", requests_per_min: 1180, error_rate_pct: 0.2, p95_latency_ms: 85, db_active_connections: 18 },
      { time: "13:54", requests_per_min: 1210, error_rate_pct: 0.2, p95_latency_ms: 88, db_active_connections: 19 },
      { time: "13:58", requests_per_min: 1240, error_rate_pct: 1.4, p95_latency_ms: 420, db_active_connections: 46 },
      { time: "14:00", requests_per_min: 1290, error_rate_pct: 28.5, p95_latency_ms: 2650, db_active_connections: 89 },
      { time: "14:02", requests_per_min: 1310, error_rate_pct: 94.6, p95_latency_ms: 5000, db_active_connections: 100 },
      { time: "14:04", requests_per_min: 1275, error_rate_pct: 96.1, p95_latency_ms: 5000, db_active_connections: 100 },
    ],
    endpoint_summaries: [
      { endpoint: "POST /api/v1/checkout/confirm", service: "orders-api", status: "CRITICAL", error_rate_pct: 94.6, avg_latency_ms: 4920 },
      { endpoint: "GET /healthz", service: "orders-api", status: "CRITICAL", error_rate_pct: 100.0, avg_latency_ms: 5000 },
      { endpoint: "GET /assets/*", service: "cdn-edge", status: "HEALTHY", error_rate_pct: 0.0, avg_latency_ms: 14 },
      { endpoint: "POST /internal/analytics/sync", service: "analytics-replica", status: "HEALTHY", error_rate_pct: 0.1, avg_latency_ms: 62 },
    ],
    timeline: [
      { timestamp: "13:52:08 UTC", source: "cdn-edge", event: "Marketing banner CDN cache purge completed cleanly.", severity: "INFO" },
      { timestamp: "13:55:10 UTC", source: "analytics-replica", event: "Daily snapshot backup started (finished 13:57:40).", severity: "INFO" },
      { timestamp: "13:58:02 UTC", source: "orders-api", event: "Release v2.14.8 deployed to all 4 production pods.", severity: "WARN" },
      { timestamp: "14:00:44 UTC", source: "primary-db", event: "Long-running unindexed order_audit transactions saturated connection slots.", severity: "ERROR" },
      { timestamp: "14:01:12 UTC", source: "orders-api", event: "All 100 DB connections exhausted; worker threads & /healthz froze.", severity: "CRITICAL" },
      { timestamp: "14:01:20 UTC", source: "api-gateway", event: "Gateway dropped unhealthy upstream and served 504 errors.", severity: "CRITICAL" },
    ],
    root_cause_options: [
      {
        key: "db_pool_exhaustion_v2_14_8",
        label: "Database connection pool exhaustion from v2.14.8 slow transaction",
        description:
          "Deployment v2.14.8 ran an unindexed query inside checkout transactions, holding connections open until all 100 primary-db slots saturated.",
      },
      {
        key: "cdn_cache_purge_overload",
        label: "CDN edge cache purge storm",
        description: "Purging the promo banner forced all static asset traffic directly to the origin.",
      },
      {
        key: "analytics_backup_bandwidth",
        label: "Analytics replica backup saturated VPC network",
        description: "Snapshot snap-8821 consumed all network bandwidth between gateway and API.",
      },
      {
        key: "external_dns_outage",
        label: "External DNS propagation failure",
        description: "Expired DNS records prevented client traffic from reaching the API gateway.",
      },
    ],
  },
};

const PREVIEW_KEYS: Record<string, LocalAnswerKey> = {
  "prod-checkout-outage-01": {
    criticalIds: ["LOG-03", "LOG-05", "LOG-06", "ALT-102"],
    redHerringIds: ["LOG-01", "LOG-02", "LOG-08", "ALT-104"],
    correctRootCauseKey: "db_pool_exhaustion_v2_14_8",
    keywords: ["v2.14.8", "connection", "pool", "order_audit", "primary-db", "query", "transaction", "100"],
    explanation:
      "Release v2.14.8 (13:58:02 UTC) introduced an unindexed `order_audit` query inside checkout transactions, holding DB connections open until all 100 `primary-db` slots exhausted at 14:01:12 UTC.",
    remediation: [
      "Roll back orders-api from v2.14.8 to v2.14.7 immediately.",
      "Add an index on order_audit(merchant_ref) and move audit logging outside the transaction.",
      "Enforce SQL statement timeouts and isolate /healthz from heavy DB pool checks.",
    ],
  },
};

export function previewExplain(scenarioId: string): ExplainScenarioResponse {
  const s = PREVIEW_SCENARIOS[scenarioId] ?? PREVIEW_SCENARIOS["prod-checkout-outage-01"];
  return {
    scenario_id: s.id,
    explanation: `Incident '${s.title}' affects ${s.service_affected}. Compare timestamps across alerts, server logs, and DB metrics to separate the trigger from downstream 504 symptoms.`,
    investigation_tips: [
      "Check which deployment or config change occurred immediately before latency climbed.",
      "Use endpoint error rates to rule out CDN or unrelated replica services.",
      "Pin logs that prove resource exhaustion, not just gateway timeout symptoms.",
    ],
    used_fallback: true,
  };
}

export function previewHint(
  scenarioId: string,
  collectedEvidenceIds: string[]
): HintResponse {
  const key = PREVIEW_KEYS[scenarioId] ?? PREVIEW_KEYS["prod-checkout-outage-01"];
  const collected = new Set(collectedEvidenceIds);
  const missed = key.criticalIds.filter((id) => !collected.has(id));
  if (missed.length > 0) {
    return {
      hint: `Examine ${missed[0]} and compare its timestamp against the DB connection curve.`,
      suggested_focus: `Inspect ${missed[0]}`,
      used_fallback: true,
    };
  }
  return {
    hint: "You have pinned all key clues—connect the v2.14.8 rollout to the 100/100 DB pool saturation in your hypothesis.",
    suggested_focus: "Submit root cause",
    used_fallback: true,
  };
}

export function previewEvaluate(
  scenarioId: string,
  payload: {
    collected_evidence_ids: string[];
    hypothesis: string;
    root_cause_key: string;
    hints_used: number;
  }
): InvestigationSubmitResponse {
  const key = PREVIEW_KEYS[scenarioId] ?? PREVIEW_KEYS["prod-checkout-outage-01"];
  const selected = new Set(payload.collected_evidence_ids);
  const found = key.criticalIds.filter((id) => selected.has(id));
  const missed = key.criticalIds.filter((id) => !selected.has(id));
  const herrings = key.redHerringIds.filter((id) => selected.has(id));

  const evidenceScore = Math.max(
    0,
    Math.min(50, Math.round(((found.length / key.criticalIds.length) * 50 - herrings.length * 5) * 100) / 100)
  );
  const rootCauseCorrect = payload.root_cause_key === key.correctRootCauseKey;
  const rootCauseScore = rootCauseCorrect ? 40 : 0;
  const lower = payload.hypothesis.toLowerCase();
  const matched = key.keywords.filter((kw) => lower.includes(kw)).length;
  let hypothesisScore = Math.min(10, Math.round((matched / 3) * 10 * 100) / 100);
  if (payload.hypothesis.trim().length >= 25 && hypothesisScore < 3) hypothesisScore = 3;
  const hintPenalty = Math.min(12, payload.hints_used * 3);
  const totalScore = Math.max(
    0,
    Math.min(100, Math.round((evidenceScore + rootCauseScore + hypothesisScore - hintPenalty) * 100) / 100)
  );

  return {
    submission_id: "preview-local",
    evaluation: {
      root_cause_correct: rootCauseCorrect,
      selected_root_cause_key: payload.root_cause_key,
      expected_root_cause_key: key.correctRootCauseKey,
      critical_evidence_found: found,
      critical_evidence_missed: missed,
      red_herrings_selected: herrings,
      evidence_score: evidenceScore,
      root_cause_score: rootCauseScore,
      hypothesis_score: hypothesisScore,
      hint_penalty: hintPenalty,
      total_score: totalScore,
    },
    report: {
      executive_summary: `Preview evaluation scored ${totalScore}/100. Sign in with PostgreSQL + Gemini configured to persist submissions and generate full AI coaching reports.`,
      evidence_assessment: `Pinned ${found.length}/${key.criticalIds.length} critical clues${
        missed.length ? ` (missed ${missed.join(", ")})` : ""
      }.`,
      incorrect_assumptions_analysis: herrings.length
        ? `Selected unrelated red herrings: ${herrings.join(", ")}.`
        : "No unrelated red herrings selected.",
      correct_root_cause_explanation: key.explanation,
      remediation_steps: key.remediation,
      performance_feedback:
        totalScore >= 75
          ? "Solid incident isolation—your evidence supports the true causal chain."
          : "Look for the earliest code/config change preceding database pool exhaustion.",
    },
    mastery_score: null,
    used_fallback: true,
  };
}
