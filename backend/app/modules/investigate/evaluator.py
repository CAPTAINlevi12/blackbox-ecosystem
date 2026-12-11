from app.modules.investigate.scenarios import ControlledScenario
from app.modules.investigate.schemas import (
    DeterministicEvaluationBreakdown,
    InvestigationSubmitRequest,
)


def evaluate_investigation(
    scenario: ControlledScenario,
    payload: InvestigationSubmitRequest,
) -> DeterministicEvaluationBreakdown:
    """Deterministically score evidence collection, root-cause accuracy, and hypothesis."""
    selected_set = set(payload.collected_evidence_ids)
    critical_found = [eid for eid in scenario.critical_evidence_ids if eid in selected_set]
    critical_missed = [eid for eid in scenario.critical_evidence_ids if eid not in selected_set]
    red_herrings = [eid for eid in scenario.red_herring_ids if eid in selected_set]

    total_critical = max(1, len(scenario.critical_evidence_ids))
    # Evidence contributes up to 50 points; each red herring deducts 5 points (floored at 0)
    raw_evidence = (len(critical_found) / total_critical) * 50.0 - (len(red_herrings) * 5.0)
    evidence_score = round(max(0.0, min(50.0, raw_evidence)), 2)

    root_cause_correct = payload.root_cause_key == scenario.correct_root_cause_key
    root_cause_score = 40.0 if root_cause_correct else 0.0

    # Hypothesis contributes up to 10 points based on relevant technical concepts cited
    lower_hyp = payload.hypothesis.lower()
    matched_kw = sum(1 for kw in scenario.hypothesis_keywords if kw in lower_hyp)
    hypothesis_score = round(min(10.0, (matched_kw / 3.0) * 10.0), 2)
    if len(payload.hypothesis.strip()) >= 25 and hypothesis_score < 3.0:
        hypothesis_score = 3.0

    hint_penalty = round(min(12.0, payload.hints_used * 3.0), 2)
    total_score = round(
        max(0.0, min(100.0, evidence_score + root_cause_score + hypothesis_score - hint_penalty)),
        2,
    )

    return DeterministicEvaluationBreakdown(
        root_cause_correct=root_cause_correct,
        selected_root_cause_key=payload.root_cause_key,
        expected_root_cause_key=scenario.correct_root_cause_key,
        critical_evidence_found=critical_found,
        critical_evidence_missed=critical_missed,
        red_herrings_selected=red_herrings,
        evidence_score=evidence_score,
        root_cause_score=root_cause_score,
        hypothesis_score=hypothesis_score,
        hint_penalty=hint_penalty,
        total_score=total_score,
    )
