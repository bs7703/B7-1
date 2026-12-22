from fastapi import APIRouter, Cookie, Depends, Response

from app.api.deps import (
    SESSION_COOKIE,
    get_current_user,
    get_session_repository,
    get_user_repository,
    verify_origin,
)
from app.core.config import settings
from app.schemas.auth import LoginRequest, RegisteredUser, RegisterRequest, User
from app.schemas.common import SuccessResponse
from app.services import auth_service

router = APIRouter(
    prefix="/api/auth", tags=["auth"], dependencies=[Depends(verify_origin)]
)


def _cookie_options() -> dict:
    return {
        "path": "/",
        "httponly": True,
        "samesite": "lax",
        # 로컬 HTTP 개발 환경에서만 Secure를 해제한다.
        "secure": settings.environment != "development",
    }


@router.post("/register", status_code=201, response_model=SuccessResponse[RegisteredUser])
def register(body: RegisterRequest, users=Depends(get_user_repository)):
    user = auth_service.register(users, body.username, body.password)
    data = RegisteredUser(user_id=user.id, username=user.username, created_at=user.created_at)
    return SuccessResponse(data=data)


@router.post("/login", response_model=SuccessResponse[User])
def login(
    body: LoginRequest,
    response: Response,
    users=Depends(get_user_repository),
    sessions=Depends(get_session_repository),
):
    user, token = auth_service.login(
        users, sessions, body.username, body.password, settings.session_ttl_seconds
    )
    response.set_cookie(
        SESSION_COOKIE, token, max_age=settings.session_ttl_seconds, **_cookie_options()
    )
    return SuccessResponse(data=User(user_id=user.id, username=user.username))


@router.post(
    "/logout", response_model=SuccessResponse[None], dependencies=[Depends(get_current_user)]
)
def logout(
    response: Response,
    session_id: str | None = Cookie(default=None),
    sessions=Depends(get_session_repository),
):
    auth_service.logout(sessions, session_id)
    response.delete_cookie(SESSION_COOKIE, **_cookie_options())
    return SuccessResponse(data=None)


@router.get("/me", response_model=SuccessResponse[User])
def me(user=Depends(get_current_user)):
    return SuccessResponse(data=User(user_id=user.id, username=user.username))
