from app.modules.investigate.scenarios import ControlledScenario
from app.modules.investigate.schemas import (
    AIIncidentReport,
    DeterministicEvaluationBreakdown,
    ExplainScenarioResponse,
    HintRequest,
    HintResponse,
)

INVESTIGATE_SYSTEM_INSTRUCTION = (
    "You are a senior SRE & engineering mentor inside BLACKBOX Investigate. "
    "Ground every statement strictly in the verified incident artifacts provided. "
    "Never invent logs, metrics, or alternative root causes."
)


def build_explain_prompt(scenario: ControlledScenario, learning_level: str) -> tuple[str, ExplainScenarioResponse]:
    alerts_text = "\n".join(f"- [{a.id}] {a.timestamp} {a.service}: {a.title}" for a in scenario.detail.alerts)
    prompt = (
        f"Student level: {learning_level}\n"
        f"Scenario: {scenario.detail.title}\n"
        f"Briefing: {scenario.detail.introduction}\n"
        f"Initial Alerts:\n{alerts_text}\n\n"
        "Provide a concise scenario explanation that clarifies what symptoms were observed "
        "and 3 practical investigation tips WITHOUT revealing the root cause."
    )
    fallback = ExplainScenarioResponse(
        scenario_id=scenario.detail.id,
        explanation=(
            f"Incident '{scenario.detail.title}' affects {scenario.detail.service_affected}. "
            "Compare timestamps across alerts, server logs, and latency metrics to separate "
            "the initial trigger from downstream symptoms."
        ),
        investigation_tips=[
            "Check what changed right before the first latency or error spike.",
            "Compare healthy endpoints against failing endpoints to rule out network-wide issues.",
            "Pin log entries that show the exact resource bottleneck, not just the final 504 symptom.",
        ],
        used_fallback=True,
    )
    return prompt, fallback


def build_hint_prompt(
    scenario: ControlledScenario, payload: HintRequest
) -> tuple[str, HintResponse]:
    collected = set(payload.collected_evidence_ids)
    missed = [eid for eid in scenario.critical_evidence_ids if eid not in collected]
    next_id = missed[0] if missed else scenario.critical_evidence_ids[-1]

    prompt = (
        f"Scenario: {scenario.detail.title}\n"
        f"Critical evidence IDs: {list(scenario.critical_evidence_ids)}\n"
        f"Student collected: {payload.collected_evidence_ids}\n"
        f"Student hypothesis so far: {payload.hypothesis or '(none yet)'}\n"
        f"Evidence note for next missed clue ({next_id}): {scenario.evidence_notes.get(next_id, '')}\n\n"
        "Give a single Socratic hint nudging the student toward the next useful clue without "
        "directly naming the final root cause."
    )

    if missed:
        fallback_hint = (
            f"Look closely around the timestamp of {next_id} and trace which service failed first "
            "versus which component merely reported the downstream timeout."
        )
        focus = f"Inspect {next_id}"
    else:
        fallback_hint = (
            "You have collected all critical clues! Connect the earliest change event to the "
            "resource saturation log in your hypothesis."
        )
        focus = "Synthesize timeline into root cause"

    fallback = HintResponse(hint=fallback_hint, suggested_focus=focus, used_fallback=True)
    return prompt, fallback


def build_report_prompt(
    scenario: ControlledScenario,
    evaluation: DeterministicEvaluationBreakdown,
    hypothesis: str,
) -> tuple[str, AIIncidentReport]:
    selected_opt = next(
        (o.label for o in scenario.detail.root_cause_options if o.key == evaluation.selected_root_cause_key),
        evaluation.selected_root_cause_key,
    )
    expected_opt = next(
        (o.label for o in scenario.detail.root_cause_options if o.key == evaluation.expected_root_cause_key),
        evaluation.expected_root_cause_key,
    )

    prompt = (
        f"Scenario: {scenario.detail.title}\n"
        f"Verified Root Cause: {expected_opt}\n"
        f"Verified Technical Explanation: {scenario.canonical_explanation}\n"
        f"Student Selected Root Cause: {selected_opt} (Correct: {evaluation.root_cause_correct})\n"
        f"Student Hypothesis: {hypothesis}\n"
        f"Critical Evidence Found: {evaluation.critical_evidence_found}\n"
        f"Critical Evidence Missed: {evaluation.critical_evidence_missed}\n"
        f"Red Herrings Selected: {evaluation.red_herrings_selected}\n"
        f"Deterministic Total Score: {evaluation.total_score}/100\n\n"
        "Evaluate the student's investigation strictly against these facts. Explain any incorrect "
        "assumptions or red herrings, assess their evidence selection, and give concrete remediation steps."
    )

    if evaluation.red_herrings_selected:
        herring_notes = " ".join(
            f"{rid}: {scenario.evidence_notes.get(rid, 'Unrelated event.')}"
            for rid in evaluation.red_herrings_selected
        )
    else:
        herring_notes = (
            "You avoided all unrelated red herrings."
            if evaluation.root_cause_correct
            else f"Your selected root cause ('{selected_opt}') did not account for the earliest bottleneck."
        )

    evidence_summary = (
        f"Found {len(evaluation.critical_evidence_found)}/"
        f"{len(scenario.critical_evidence_ids)} critical evidence items"
        + (
            f"; missed {', '.join(evaluation.critical_evidence_missed)}."
            if evaluation.critical_evidence_missed
            else "."
        )
    )

    fallback = AIIncidentReport(
        executive_summary=(
            f"Investigation scored {evaluation.total_score}/100. "
            + (
                "You accurately diagnosed the root cause and backed it with evidence."
                if evaluation.root_cause_correct
                else f"The selected root cause was incorrect; the verified cause was '{expected_opt}'."
            )
        ),
        evidence_assessment=evidence_summary,
        incorrect_assumptions_analysis=herring_notes,
        correct_root_cause_explanation=scenario.canonical_explanation,
        remediation_steps=list(scenario.canonical_remediation),
        performance_feedback=(
            "Strong diagnostic workflow—correlating timeline changes with resource saturation is key in SRE."
            if evaluation.total_score >= 75
            else "Focus on tracing the earliest causal change before downstream 504 timeouts appeared."
        ),
    )
    return prompt, fallback
