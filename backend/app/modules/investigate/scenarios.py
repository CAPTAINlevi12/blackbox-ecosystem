from dataclasses import dataclass

from app.modules.investigate.schemas import (
    EndpointHealthSummary,
    InvestigateScenarioDetail,
    InvestigateScenarioSummary,
    NetworkTimePoint,
    RootCauseOption,
    ScenarioAlert,
    ScenarioLogEntry,
    TimelineEvent,
)


@dataclass(frozen=True)
class ControlledScenario:
    """Internal scenario definition containing both public artifacts and ground truth."""

    detail: InvestigateScenarioDetail
    critical_evidence_ids: tuple[str, ...]
    red_herring_ids: tuple[str, ...]
    correct_root_cause_key: str
    hypothesis_keywords: tuple[str, ...]
    canonical_explanation: str
    canonical_remediation: tuple[str, ...]
    evidence_notes: dict[str, str]


_PROD_OUTAGE_SCENARIO = ControlledScenario(
    detail=InvestigateScenarioDetail(
        id="prod-checkout-outage-01",
        title="Production API & Checkout Outage",
        subtitle="Incident INC-2048 · prod-us-east-1 suddenly stopped serving checkout traffic",
        difficulty="Intermediate",
        concept_slug="production-outage",
        estimated_minutes=12,
        service_affected="orders-api / primary-db",
        introduction=(
            "At 14:01 UTC, the company's production e-commerce API suddenly became "
            "unavailable to customers. Payment checkouts began returning 504 Gateway "
            "Timeout and automated health probes started failing across all four API pods. "
            "Three operational changes occurred within the last 10 minutes—inspect the "
            "alerts, server logs, network summaries, and timeline to isolate what actually "
            "triggered the outage."
        ),
        objectives=[
            "Filter and inspect server logs, system alerts, and network summaries.",
            "Pin at least 3 high-signal pieces of evidence while avoiding red herrings.",
            "Formulate a clear technical hypothesis explaining the causal chain.",
            "Identify the true root cause and generate your final incident report.",
        ],
        alerts=[
            ScenarioAlert(
                id="ALT-101",
                timestamp="14:01:15 UTC",
                severity="CRITICAL",
                service="orders-api",
                title="Pod Health Probe Timeout",
                message="4/4 pods failed HTTP GET /healthz within 5000ms threshold.",
            ),
            ScenarioAlert(
                id="ALT-102",
                timestamp="14:01:18 UTC",
                severity="CRITICAL",
                service="primary-db",
                title="PostgreSQL Connection Pool Exhausted",
                message="Active connections reached 100/100 (100% saturation); new connections rejected.",
            ),
            ScenarioAlert(
                id="ALT-103",
                timestamp="14:02:04 UTC",
                severity="CRITICAL",
                service="api-gateway",
                title="504 Upstream Timeout Spike",
                message="Error rate on POST /api/v1/checkout/confirm exceeded 94%.",
            ),
            ScenarioAlert(
                id="ALT-104",
                timestamp="13:55:10 UTC",
                severity="INFO",
                service="analytics-replica",
                title="Scheduled Snapshot Running",
                message="Automated daily read-replica backup snap-8821 initiated (completed 13:57:40).",
            ),
        ],
        logs=[
            ScenarioLogEntry(
                id="LOG-01",
                timestamp="13:52:08 UTC",
                service="cdn-edge",
                severity="INFO",
                message="Cache purge completed for /assets/promo-banner.webp in 12ms (status 200).",
            ),
            ScenarioLogEntry(
                id="LOG-02",
                timestamp="13:55:12 UTC",
                service="analytics-replica",
                severity="INFO",
                message="Backup snapshot snap-8821 started; replica replication lag steady at 18ms.",
            ),
            ScenarioLogEntry(
                id="LOG-03",
                timestamp="13:58:02 UTC",
                service="orders-api",
                severity="INFO",
                message="Rolled out release v2.14.8 (commit 9f41c2a: 'Add unindexed order_audit lookup inside checkout transaction').",
            ),
            ScenarioLogEntry(
                id="LOG-04",
                timestamp="13:59:19 UTC",
                service="orders-api",
                severity="WARN",
                message="DBPoolWait: checkout worker waited 1420ms for connection from primary-db pool (68/100 active).",
            ),
            ScenarioLogEntry(
                id="LOG-05",
                timestamp="14:00:44 UTC",
                service="primary-db",
                severity="ERROR",
                message="FATAL: too many clients already — query 'SELECT * FROM order_audit WHERE merchant_ref=$1' holding open transaction >28s.",
            ),
            ScenarioLogEntry(
                id="LOG-06",
                timestamp="14:01:12 UTC",
                service="orders-api",
                severity="CRITICAL",
                message="Connection pool exhausted (100/100 leased); POST /checkout/confirm and /healthz blocking until 5000ms timeout.",
            ),
            ScenarioLogEntry(
                id="LOG-07",
                timestamp="14:01:20 UTC",
                service="api-gateway",
                severity="ERROR",
                message="Upstream orders-api:8080 marked unhealthy; returning HTTP 504 Gateway Timeout.",
            ),
            ScenarioLogEntry(
                id="LOG-08",
                timestamp="14:01:45 UTC",
                service="cdn-edge",
                severity="INFO",
                message="Static asset cache hit ratio 99.1%, 0 origin errors recorded.",
            ),
        ],
        network_timeseries=[
            NetworkTimePoint(
                time="13:50", requests_per_min=1180, error_rate_pct=0.2, p95_latency_ms=85, db_active_connections=18
            ),
            NetworkTimePoint(
                time="13:54", requests_per_min=1210, error_rate_pct=0.2, p95_latency_ms=88, db_active_connections=19
            ),
            NetworkTimePoint(
                time="13:58", requests_per_min=1240, error_rate_pct=1.4, p95_latency_ms=420, db_active_connections=46
            ),
            NetworkTimePoint(
                time="14:00", requests_per_min=1290, error_rate_pct=28.5, p95_latency_ms=2650, db_active_connections=89
            ),
            NetworkTimePoint(
                time="14:02", requests_per_min=1310, error_rate_pct=94.6, p95_latency_ms=5000, db_active_connections=100
            ),
            NetworkTimePoint(
                time="14:04", requests_per_min=1275, error_rate_pct=96.1, p95_latency_ms=5000, db_active_connections=100
            ),
        ],
        endpoint_summaries=[
            EndpointHealthSummary(
                endpoint="POST /api/v1/checkout/confirm",
                service="orders-api",
                status="CRITICAL",
                error_rate_pct=94.6,
                avg_latency_ms=4920,
            ),
            EndpointHealthSummary(
                endpoint="GET /healthz",
                service="orders-api",
                status="CRITICAL",
                error_rate_pct=100.0,
                avg_latency_ms=5000,
            ),
            EndpointHealthSummary(
                endpoint="GET /assets/*",
                service="cdn-edge",
                status="HEALTHY",
                error_rate_pct=0.0,
                avg_latency_ms=14,
            ),
            EndpointHealthSummary(
                endpoint="POST /internal/analytics/sync",
                service="analytics-replica",
                status="HEALTHY",
                error_rate_pct=0.1,
                avg_latency_ms=62,
            ),
        ],
        timeline=[
            TimelineEvent(
                timestamp="13:52:08 UTC",
                source="cdn-edge",
                event="Marketing banner CDN cache purge completed cleanly.",
                severity="INFO",
            ),
            TimelineEvent(
                timestamp="13:55:10 UTC",
                source="analytics-replica",
                event="Daily snapshot backup started (finished 13:57:40).",
                severity="INFO",
            ),
            TimelineEvent(
                timestamp="13:58:02 UTC",
                source="orders-api",
                event="Release v2.14.8 deployed to all 4 production pods.",
                severity="WARN",
            ),
            TimelineEvent(
                timestamp="14:00:44 UTC",
                source="primary-db",
                event="Long-running unindexed order_audit transactions saturated connection slots.",
                severity="ERROR",
            ),
            TimelineEvent(
                timestamp="14:01:12 UTC",
                source="orders-api",
                event="All 100 DB connections exhausted; worker threads & /healthz froze.",
                severity="CRITICAL",
            ),
            TimelineEvent(
                timestamp="14:01:20 UTC",
                source="api-gateway",
                event="Gateway dropped unhealthy upstream and served 504 errors.",
                severity="CRITICAL",
            ),
        ],
        root_cause_options=[
            RootCauseOption(
                key="db_pool_exhaustion_v2_14_8",
                label="Database connection pool exhaustion from v2.14.8 slow transaction",
                description=(
                    "Deployment v2.14.8 ran an unindexed query inside checkout transactions, "
                    "holding connections open until all 100 primary-db slots saturated."
                ),
            ),
            RootCauseOption(
                key="cdn_cache_purge_overload",
                label="CDN edge cache purge storm",
                description=(
                    "Purging the promo banner forced all static asset traffic directly to the origin."
                ),
            ),
            RootCauseOption(
                key="analytics_backup_bandwidth",
                label="Analytics replica backup saturated VPC network",
                description=(
                    "Snapshot snap-8821 consumed all network bandwidth between gateway and API."
                ),
            ),
            RootCauseOption(
                key="external_dns_outage",
                label="External DNS propagation failure",
                description=(
                    "Expired DNS records prevented client traffic from reaching the API gateway."
                ),
            ),
        ],
    ),
    critical_evidence_ids=("LOG-03", "LOG-05", "LOG-06", "ALT-102"),
    red_herring_ids=("LOG-01", "LOG-02", "LOG-08", "ALT-104"),
    correct_root_cause_key="db_pool_exhaustion_v2_14_8",
    hypothesis_keywords=(
        "v2.14.8",
        "connection",
        "pool",
        "order_audit",
        "primary-db",
        "query",
        "transaction",
        "100",
        "exhaust",
    ),
    canonical_explanation=(
        "Release v2.14.8 (deployed at 13:58:02 UTC) introduced an unindexed lookup on "
        "`order_audit` inside the checkout DB transaction. As traffic arrived, transactions "
        "held connections open for >28s until all 100 slots on `primary-db` filled at "
        "14:01:12 UTC. Once the pool was exhausted, both `/checkout/confirm` and `/healthz` "
        "timed out, causing the API Gateway to mark `orders-api` unhealthy and emit HTTP 504."
    ),
    canonical_remediation=(
        "Roll back `orders-api` from v2.14.8 to v2.14.7 immediately to restore healthy checkout traffic.",
        "Add a B-tree index on `order_audit(merchant_ref)` and move audit logging outside the critical transaction.",
        "Enforce strict SQL statement timeouts (`statement_timeout`) and isolate `/healthz` from heavy DB pool checks.",
        "Configure connection pool saturation alerts at 75% capacity before full exhaustion.",
    ),
    evidence_notes={
        "LOG-03": "Pinpoints the exact code release v2.14.8 right before latency began climbing at 13:58 UTC.",
        "LOG-05": "Confirms primary-db ran out of client slots due to slow unindexed `order_audit` transactions.",
        "LOG-06": "Connects DB pool exhaustion directly to `/checkout/confirm` and `/healthz` timeouts.",
        "ALT-102": "System-level confirmation of 100/100 active PostgreSQL connections.",
        "LOG-01": "Red herring: CDN cache purge succeeded cleanly at 13:52 UTC with zero error spike.",
        "LOG-02": "Red herring: Read-replica backup stayed healthy with 18ms lag.",
        "LOG-08": "Red herring: CDN hit ratio remained 99.1% throughout the outage.",
        "ALT-104": "Red herring: Replica backup was routine and isolated from `primary-db`.",
    },
)


_MOTOR_FAULT_SCENARIO = ControlledScenario(
    detail=InvestigateScenarioDetail(
        id="motor-controller-fault-02",
        title="DC Motor Drive Overcurrent Shutdown",
        subtitle="Incident INC-2051 · Assembly line drive #3 tripped thermal protection",
        difficulty="Beginner",
        concept_slug="electric-motor",
        estimated_minutes=8,
        service_affected="motor-drive-03",
        introduction=(
            "An industrial DC electric motor drive on Assembly Line #3 abruptly shut down "
            "mid-shift. The PLC telemetry shows normal supply voltage at startup followed by "
            "a sudden current spike and thermal trip. Inspect the sensor logs, power "
            "summaries, and alerts to diagnose why the motor stopped working."
        ),
        objectives=[
            "Examine electrical current, RPM, and bearing telemetry alerts.",
            "Pin the key diagnostic signals showing mechanical stall vs power supply.",
            "Identify the root cause linking electrical overcurrent to mechanical load.",
        ],
        alerts=[
            ScenarioAlert(
                id="M-ALT-01",
                timestamp="09:14:02 UTC",
                severity="WARN",
                service="motor-drive-03",
                title="Armature Current Above Nominal",
                message="Draw rose from 4.2A nominal to 16.8A (400% rated load).",
            ),
            ScenarioAlert(
                id="M-ALT-02",
                timestamp="09:14:09 UTC",
                severity="CRITICAL",
                service="motor-drive-03",
                title="Thermal Overcurrent Trip",
                message="Driver MOSFET stage tripped at 98°C to prevent winding burnout.",
            ),
            ScenarioAlert(
                id="M-ALT-03",
                timestamp="09:10:00 UTC",
                severity="INFO",
                service="substation-bus",
                title="Grid Voltage Nominal",
                message="24.0V DC bus stable within ±0.2V tolerance.",
            ),
        ],
        logs=[
            ScenarioLogEntry(
                id="M-LOG-01",
                timestamp="09:10:05 UTC",
                service="substation-bus",
                severity="INFO",
                message="Supply rail verified at 24.0V DC; ripple < 15mV.",
            ),
            ScenarioLogEntry(
                id="M-LOG-02",
                timestamp="09:13:58 UTC",
                service="rotor-encoder",
                severity="WARN",
                message="Shaft speed dropped from 1800 RPM to 0 RPM while 24.0V remained applied.",
            ),
            ScenarioLogEntry(
                id="M-LOG-03",
                timestamp="09:14:03 UTC",
                service="motor-drive-03",
                severity="ERROR",
                message="Back-EMF dropped to 0V on stalled rotor; I = V/R_armature surged to 16.8A.",
            ),
            ScenarioLogEntry(
                id="M-LOG-04",
                timestamp="09:14:09 UTC",
                service="motor-drive-03",
                severity="CRITICAL",
                message="Overcurrent latch engaged; power stage disabled at 98°C.",
            ),
        ],
        network_timeseries=[
            NetworkTimePoint(
                time="09:12", requests_per_min=1800, error_rate_pct=0.0, p95_latency_ms=42, db_active_connections=42
            ),
            NetworkTimePoint(
                time="09:13", requests_per_min=1790, error_rate_pct=0.0, p95_latency_ms=43, db_active_connections=43
            ),
            NetworkTimePoint(
                time="09:14", requests_per_min=0, error_rate_pct=100.0, p95_latency_ms=98, db_active_connections=168
            ),
        ],
        endpoint_summaries=[
            EndpointHealthSummary(
                endpoint="24V Supply Rail",
                service="substation-bus",
                status="HEALTHY",
                error_rate_pct=0.0,
                avg_latency_ms=24,
            ),
            EndpointHealthSummary(
                endpoint="Rotor Shaft Encoder",
                service="rotor-encoder",
                status="CRITICAL",
                error_rate_pct=100.0,
                avg_latency_ms=0,
            ),
        ],
        timeline=[
            TimelineEvent(
                timestamp="09:10:05 UTC",
                source="substation-bus",
                event="24V DC bus verified healthy.",
                severity="INFO",
            ),
            TimelineEvent(
                timestamp="09:13:58 UTC",
                source="rotor-encoder",
                event="Rotor shaft jammed/stalled to 0 RPM.",
                severity="WARN",
            ),
            TimelineEvent(
                timestamp="09:14:03 UTC",
                source="motor-drive-03",
                event="Zero back-EMF caused stall current surge to 16.8A.",
                severity="ERROR",
            ),
            TimelineEvent(
                timestamp="09:14:09 UTC",
                source="motor-drive-03",
                event="Thermal trip cut power to protect windings.",
                severity="CRITICAL",
            ),
        ],
        root_cause_options=[
            RootCauseOption(
                key="mechanical_rotor_stall_overcurrent",
                label="Mechanical rotor stall eliminated back-EMF, triggering overcurrent trip",
                description=(
                    "A jammed shaft stopped rotor rotation (0 RPM), dropping back-EMF to 0V "
                    "so current spiked via Ohm's law (I = V / R) and tripped thermal protection."
                ),
            ),
            RootCauseOption(
                key="power_supply_brownout",
                label="DC power supply voltage brownout",
                description="The 24V supply dropped below operating threshold.",
            ),
            RootCauseOption(
                key="firmware_clock_drift",
                label="PLC telemetry clock drift",
                description="Timestamps drifted and caused a false dashboard alert.",
            ),
        ],
    ),
    critical_evidence_ids=("M-LOG-02", "M-LOG-03", "M-ALT-01"),
    red_herring_ids=("M-LOG-01", "M-ALT-03"),
    correct_root_cause_key="mechanical_rotor_stall_overcurrent",
    hypothesis_keywords=("stall", "rotor", "0 rpm", "back-emf", "current", "16.8"),
    canonical_explanation=(
        "A mechanical jam halted the motor rotor (0 RPM) at 09:13:58 UTC while 24V remained "
        "applied. Without rotation, counter-electromotive force (back-EMF) fell to 0V, causing "
        "armature current to surge to 16.8A (`I = V / R`) and triggering the 98°C thermal trip."
    ),
    canonical_remediation=(
        "Inspect and clear the mechanical jam on the motor shaft and bearings before re-energizing.",
        "Verify winding insulation resistance and MOSFET temperature sensor calibration.",
        "Add a fast stall-detection cutoff based on zero RPM + rising current before thermal limits.",
    ),
    evidence_notes={
        "M-LOG-02": "Shows rotor RPM dropped to 0 while supply voltage was still active.",
        "M-LOG-03": "Explains the physics link: zero back-EMF caused the 16.8A stall current.",
        "M-ALT-01": "Confirms 400% overcurrent immediately before thermal trip.",
        "M-LOG-01": "Red herring: confirms 24V power rail was stable and not a brownout.",
        "M-ALT-03": "Red herring: substation voltage remained nominal.",
    },
)


SCENARIOS_BY_ID: dict[str, ControlledScenario] = {
    _PROD_OUTAGE_SCENARIO.detail.id: _PROD_OUTAGE_SCENARIO,
    _MOTOR_FAULT_SCENARIO.detail.id: _MOTOR_FAULT_SCENARIO,
}


def list_scenarios() -> list[InvestigateScenarioSummary]:
    return [
        InvestigateScenarioSummary(
            id=s.detail.id,
            title=s.detail.title,
            subtitle=s.detail.subtitle,
            difficulty=s.detail.difficulty,
            concept_slug=s.detail.concept_slug,
            estimated_minutes=s.detail.estimated_minutes,
            service_affected=s.detail.service_affected,
        )
        for s in SCENARIOS_BY_ID.values()
    ]


def get_controlled_scenario(scenario_id: str) -> ControlledScenario | None:
    return SCENARIOS_BY_ID.get(scenario_id)
