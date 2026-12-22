"""비밀번호 해싱과 세션 토큰 생성."""

import base64
import hashlib
import secrets

import bcrypt


def _prehash(password: str) -> bytes:
    # bcrypt는 72바이트까지만 사용하므로, 긴 비밀번호가 잘리지 않게 먼저 SHA-256을 적용한다.
    return base64.b64encode(hashlib.sha256(password.encode("utf-8")).digest())


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_prehash(password), bcrypt.gensalt()).decode("ascii")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(_prehash(password), password_hash.encode("ascii"))


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_session_token(token: str) -> str:
    """DB에는 원본 토큰이 아닌 해시만 저장한다."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
