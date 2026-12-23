"""라우터에서 사용하는 의존성."""

from uuid import uuid4

from fastapi import Cookie, Depends, Request

from app.core.config import settings
from app.core.exceptions import ForbiddenError
from app.repositories import chat_repository, session_repository, user_repository
from app.services import ai_service, auth_service

SESSION_COOKIE = "session_id"


def verify_origin(request: Request) -> None:
    """POST 요청의 Origin이 허용 목록에 있는지 검사한다."""
    if request.method != "POST":
        return
    origin = request.headers.get("origin")
    # 브라우저는 POST에 Origin을 항상 붙인다. 없는 요청은 curl 등 비브라우저 클라이언트다.
    if origin is None:
        return
    allowed = {item.strip().rstrip("/") for item in settings.allowed_origins.split(",")}
    if origin not in allowed:
        raise ForbiddenError()


def get_user_repository():
    return user_repository


def get_session_repository():
    return session_repository


def get_chat_repository():
    return chat_repository


def get_ai_service():
    return ai_service


def get_request_id(request: Request) -> str:
    # D의 request-ID 미들웨어가 값을 넣으면 그것을 사용한다.
    return getattr(request.state, "request_id", None) or str(uuid4())


def get_current_user(
    session_id: str | None = Cookie(default=None),
    users=Depends(get_user_repository),
    sessions=Depends(get_session_repository),
):
    return auth_service.authenticate(users, sessions, session_id)
