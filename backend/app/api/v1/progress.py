import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.progress import (
    AIStatusResponse,
    ActivityHistoryResponse,
    ConceptMasteryResponse,
    EvaluationResultCreateRequest,
    EvaluationResultResponse,
    ProgressSummaryResponse,
    RecommendationItem,
    SessionCreateRequest,
    SessionResponse,
    SessionUpdateRequest,
    SimulationRunCreateRequest,
    SimulationRunResponse,
)
from app.services.ai_service import AIService, get_ai_service
from app.services.evaluation_service import EvaluationService
from app.services.history_service import HistoryService
from app.services.mastery_service import MasteryService
from app.services.seed_service import ensure_default_catalog
from app.services.session_service import SessionService

router = APIRouter(tags=["progress-and-sessions"])


@router.get("/progress/summary", response_model=ProgressSummaryResponse)
def get_progress_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProgressSummaryResponse:
    ensure_default_catalog(db)
    return MasteryService(db).get_summary(current_user.id)


@router.get("/progress/history", response_model=ActivityHistoryResponse)
def get_progress_history(
    module: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ActivityHistoryResponse:
    return HistoryService(db).get_history(
        current_user.id, module=module, limit=limit, offset=offset
    )


@router.get("/progress/mastery", response_model=list[ConceptMasteryResponse])
def get_concept_mastery(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ConceptMasteryResponse]:
    ensure_default_catalog(db)
    return MasteryService(db).get_mastery_list(current_user.id)


@router.get("/progress/recommendations", response_model=list[RecommendationItem])
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[RecommendationItem]:
    ensure_default_catalog(db)
    return MasteryService(db).get_recommendations(current_user.id)


@router.post("/sessions", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
def start_session(
    payload: SessionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SessionResponse:
    ensure_default_catalog(db)
    session = SessionService(db).start_session(current_user.id, payload)
    return SessionResponse.model_validate(session)


@router.patch("/sessions/{session_id}", response_model=SessionResponse)
def update_session(
    session_id: uuid.UUID,
    payload: SessionUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SessionResponse:
    session = SessionService(db).update_session(current_user.id, session_id, payload)
    return SessionResponse.model_validate(session)


@router.post(
    "/sessions/{session_id}/runs",
    response_model=SimulationRunResponse,
    status_code=status.HTTP_201_CREATED,
)
def record_simulation_run(
    session_id: uuid.UUID,
    payload: SimulationRunCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SimulationRunResponse:
    run = SessionService(db).record_simulation_run(current_user.id, session_id, payload)
    return SimulationRunResponse.model_validate(run)


@router.post("/sessions/{session_id}/evaluations", response_model=EvaluationResultResponse)
def record_evaluation(
    session_id: uuid.UUID,
    payload: EvaluationResultCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EvaluationResultResponse:
    ensure_default_catalog(db)
    return EvaluationService(db).record_evaluation(current_user.id, session_id, payload)


@router.get("/ai/status", response_model=AIStatusResponse)
def get_ai_status(
    _: User = Depends(get_current_user),
    ai_service: AIService = Depends(get_ai_service),
) -> AIStatusResponse:
    return AIStatusResponse(
        configured=ai_service.is_configured,
        model=ai_service.model_name,
    )
