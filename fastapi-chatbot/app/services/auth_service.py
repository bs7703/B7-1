"""인증 규칙. 저장소 함수는 docs/api-contracts/internal/repository.md를 따른다."""

from datetime import datetime, timedelta, timezone

from sqlalchemy.exc import IntegrityError

from app.core.exceptions import InvalidCredentialsError, UnauthorizedError, UsernameExistsError
from app.core.security import (
    generate_session_token,
    hash_password,
    hash_session_token,
    verify_password,
)

# 없는 아이디도 같은 시간이 걸리도록 비교에 사용하는 해시
_DUMMY_HASH = hash_password("dummy-password")


def _to_utc(value: datetime | str) -> datetime:
    if isinstance(value, str):
        value = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def register(users, username: str, password: str):
    if users.get_user_by_username(username) is not None:
        raise UsernameExistsError()
    try:
        return users.create_user(username, hash_password(password))
    except IntegrityError as exc:  # 동시 가입은 DB UNIQUE 제약이 막는다.
        raise UsernameExistsError() from exc


def login(users, sessions, username: str, password: str, ttl_seconds: int):
    """성공하면 (사용자, 세션 토큰 원본)을 반환한다."""
    user = users.get_user_by_username(username)
    matched = verify_password(password, user.password_hash if user else _DUMMY_HASH)
    if user is None or not matched:
        raise InvalidCredentialsError()

    token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=ttl_seconds)
    sessions.create_session(
        user.id, hash_session_token(token), expires_at.strftime("%Y-%m-%dT%H:%M:%SZ")
    )
    return user, token


def authenticate(users, sessions, token: str | None):
    if not token:
        raise UnauthorizedError()
    token_hash = hash_session_token(token)
    session = sessions.get_session_by_hash(token_hash)
    if session is None:
        raise UnauthorizedError()
    if _to_utc(session.expires_at) <= datetime.now(timezone.utc):
        sessions.delete_session(token_hash)
        raise UnauthorizedError()
    user = users.get_user_by_id(session.user_id)
    if user is None:
        raise UnauthorizedError()
    return user


def logout(sessions, token: str) -> None:
    sessions.delete_session(hash_session_token(token))
