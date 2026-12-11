import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import AppException
from app.core.security import get_current_user
from app.models.module_records import InvestigationSubmission
from app.models.user import User
from app.modules.investigate.evaluator import evaluate_investigation
from app.modules.investigate.prompts import (
    INVESTIGATE_SYSTEM_INSTRUCTION,
    build_explain_prompt,
    build_hint_prompt,
    build_report_prompt,
)
from app.modules.investigate.scenarios import get_controlled_scenario, list_scenarios
from app.modules.investigate.schemas import (
    AIIncidentReport,
    ExplainScenarioResponse,
    HintRequest,
    HintResponse,
    InvestigateScenarioDetail,
    InvestigateScenarioSummary,
    InvestigationSubmitRequest,
    InvestigationSubmitResponse,
)
from app.schemas.progress import EvaluationResultCreateRequest
from app.services.ai_service import AIService, get_ai_service
from app.services.evaluation_service import EvaluationService
from app.services.seed_service import ensure_default_catalog
from app.services.session_service import SessionService

router = APIRouter(prefix="/investigate", tags=["investigate"])


@router.get("/scenarios", response_model=list[InvestigateScenarioSummary])
def get_investigate_scenarios(
    _: User = Depends(get_current_user),
) -> list[InvestigateScenarioSummary]:
    return list_scenarios()


@router.get("/scenarios/{scenario_id}", response_model=InvestigateScenarioDetail)
def get_investigate_scenario_detail(
    scenario_id: str,
    _: User = Depends(get_current_user),
) -> InvestigateScenarioDetail:
    controlled = get_controlled_scenario(scenario_id)
    if controlled is None:
        raise AppException(
            message=f"Scenario '{scenario_id}' not found",
            code="SCENARIO_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return controlled.detail


@router.post("/scenarios/{scenario_id}/explain", response_model=ExplainScenarioResponse)
def explain_investigate_scenario(
    scenario_id: str,
    current_user: User = Depends(get_current_user),
    ai_service: AIService = Depends(get_ai_service),
) -> ExplainScenarioResponse:
    controlled = get_controlled_scenario(scenario_id)
    if controlled is None:
        raise AppException(
            message=f"Scenario '{scenario_id}' not found",
            code="SCENARIO_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    prompt, fallback = build_explain_prompt(controlled, current_user.learning_level)
    parsed, used_fallback = ai_service.generate_structured(
        system_instruction=INVESTIGATE_SYSTEM_INSTRUCTION,
        prompt=prompt,
        response_schema=ExplainScenarioResponse,
        fallback_factory=lambda: fallback,
    )
    parsed.scenario_id = scenario_id
    parsed.used_fallback = used_fallback
    return parsed


@router.post("/sessions/{session_id}/hint", response_model=HintResponse)
def get_investigation_hint(
    session_id: uuid.UUID,
    payload: HintRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    ai_service: AIService = Depends(get_ai_service),
) -> HintResponse:
    session = SessionService(db).get_user_session(current_user.id, session_id)
    controlled = get_controlled_scenario(session.scenario_key)
    if controlled is None:
        raise AppException(
            message=f"Scenario '{session.scenario_key}' not found",
            code="SCENARIO_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    prompt, fallback = build_hint_prompt(controlled, payload)
    parsed, used_fallback = ai_service.generate_structured(
        system_instruction=INVESTIGATE_SYSTEM_INSTRUCTION,
        prompt=prompt,
        response_schema=HintResponse,
        fallback_factory=lambda: fallback,
    )
    parsed.used_fallback = used_fallback
    return parsed


@router.post("/sessions/{session_id}/submit", response_model=InvestigationSubmitResponse)
def submit_investigation(
    session_id: uuid.UUID,
    payload: InvestigationSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    ai_service: AIService = Depends(get_ai_service),
) -> InvestigationSubmitResponse:
    ensure_default_catalog(db)
    session = SessionService(db).get_user_session(current_user.id, session_id)
    controlled = get_controlled_scenario(session.scenario_key)
    if controlled is None:
        raise AppException(
            message=f"Scenario '{session.scenario_key}' not found",
            code="SCENARIO_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    evaluation = evaluate_investigation(controlled, payload)
    prompt, fallback_report = build_report_prompt(controlled, evaluation, payload.hypothesis)

    report, used_fallback = ai_service.generate_structured(
        system_instruction=INVESTIGATE_SYSTEM_INSTRUCTION,
        prompt=prompt,
        response_schema=AIIncidentReport,
        fallback_factory=lambda: fallback_report,
    )

    submission = InvestigationSubmission(
        session_id=session.id,
        scenario_id=controlled.detail.id,
        selected_evidence_ids=payload.collected_evidence_ids,
        hypothesis=payload.hypothesis,
        root_cause_key=payload.root_cause_key,
        score=evaluation.total_score,
        ai_feedback_json=report.model_dump(),
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    eval_result = EvaluationService(db).record_evaluation(
        user_id=current_user.id,
        session_id=session.id,
        payload=EvaluationResultCreateRequest(
            score=evaluation.total_score,
            indicators={
                "root_cause_correct": evaluation.root_cause_correct,
                "critical_evidence_found": len(evaluation.critical_evidence_found),
                "red_herrings_selected": len(evaluation.red_herrings_selected),
                "hints_used": payload.hints_used,
            },
            mark_completed=True,
            duration_sec=payload.duration_sec,
        ),
    )

    return InvestigationSubmitResponse(
        submission_id=str(submission.id),
        evaluation=evaluation,
        report=report,
        mastery_score=eval_result.mastery.mastery_score if eval_result.mastery else None,
        used_fallback=used_fallback,
    )
