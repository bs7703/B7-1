"""라우터에서 사용하는 의존성."""

from fastapi import Cookie, Depends

from app.repositories import session_repository, user_repository
from app.services import auth_service

SESSION_COOKIE = "session_id"


def get_user_repository():
    return user_repository


def get_session_repository():
    return session_repository


def get_current_user(
    session_id: str | None = Cookie(default=None),
    users=Depends(get_user_repository),
    sessions=Depends(get_session_repository),
):
    return auth_service.authenticate(users, sessions, session_id)
