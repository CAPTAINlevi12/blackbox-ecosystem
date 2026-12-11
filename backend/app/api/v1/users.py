from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import AppException
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.auth import UserResponse, UserUpdateRequest

router = APIRouter(prefix="/users", tags=["users"])


@router.patch("/me", response_model=UserResponse, summary="Update authenticated student profile")
def update_my_profile(
    payload: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    if payload.username is not None:
        normalized_username = payload.username.strip()
        existing = db.scalar(
            select(User).where(User.username == normalized_username, User.id != current_user.id)
        )
        if existing is not None:
            raise AppException(
                message="That username is already taken",
                code="USERNAME_TAKEN",
                status_code=status.HTTP_409_CONFLICT,
            )
        current_user.username = normalized_username

    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()

    if payload.learning_level is not None:
        current_user.learning_level = payload.learning_level

    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)
