from datetime import datetime, timezone
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError

from app.api.deps import get_session_repository, get_user_repository
from app.core.security import hash_password, hash_session_token, verify_password
from app.main import app

CREDENTIALS = {"username": "hong", "password": "ExamplePassword123!"}


class FakeUsers:
    """B의 user_repository가 준비되기 전에 사용하는 인메모리 대역."""

    def __init__(self):
        self.rows = []

    def create_user(self, username, password_hash):
        user = SimpleNamespace(
            id=len(self.rows) + 1,
            username=username,
            password_hash=password_hash,
            created_at=datetime(2026, 12, 13, 6, 0),
        )
        self.rows.append(user)
        return user

    def get_user_by_username(self, username):
        return next((u for u in self.rows if u.username == username), None)

    def get_user_by_id(self, user_id):
        return next((u for u in self.rows if u.id == user_id), None)


class FakeSessions:
    def __init__(self):
        self.rows = {}

    def create_session(self, user_id, token_hash, expires_at):
        self.rows[token_hash] = SimpleNamespace(
            token_hash=token_hash,
            user_id=user_id,
            created_at=datetime.now(timezone.utc),
            expires_at=expires_at,
        )
        return self.rows[token_hash]

    def get_session_by_hash(self, token_hash):
        return self.rows.get(token_hash)

    def delete_session(self, token_hash):
        return self.rows.pop(token_hash, None) is not None


@pytest.fixture
def users():
    return FakeUsers()


@pytest.fixture
def sessions():
    return FakeSessions()


@pytest.fixture
def client(users, sessions):
    app.dependency_overrides[get_user_repository] = lambda: users
    app.dependency_overrides[get_session_repository] = lambda: sessions
    yield TestClient(app)
    app.dependency_overrides.clear()


def login(client):
    client.post("/api/auth/register", json=CREDENTIALS)
    return client.post("/api/auth/login", json=CREDENTIALS)


def test_register_stores_hash_only(client, users):
    response = client.post("/api/auth/register", json=CREDENTIALS)
    assert response.status_code == 201
    assert response.json()["data"] == {
        "user_id": 1,
        "username": "hong",
        "created_at": "2026-12-13T06:00:00Z",
    }
    assert users.rows[0].password_hash != CREDENTIALS["password"]


def test_register_duplicate(client):
    client.post("/api/auth/register", json=CREDENTIALS)
    response = client.post("/api/auth/register", json=CREDENTIALS)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "USERNAME_EXISTS"


def test_register_concurrent_duplicate(client, users):
    def raise_integrity(*_):
        raise IntegrityError("insert", {}, Exception("unique"))

    users.create_user = raise_integrity
    response = client.post("/api/auth/register", json=CREDENTIALS)
    assert response.status_code == 409


@pytest.mark.parametrize(
    "override",
    [
        {"username": "ab"},
        {"username": "a" * 31},
        {"username": "홍길동"},
        {"password": "short"},
        {"password": "a" * 129},
        {"extra": "field"},
    ],
)
def test_register_validation(client, override):
    response = client.post("/api/auth/register", json=CREDENTIALS | override)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_login_sets_cookie_and_stores_token_hash(client, sessions):
    response = login(client)
    assert response.status_code == 200
    assert response.json()["data"] == {"user_id": 1, "username": "hong"}
    cookie = response.headers["set-cookie"].lower()
    for attribute in ("httponly", "samesite=lax", "path=/", "max-age=86400"):
        assert attribute in cookie
    token = response.cookies["session_id"]
    assert list(sessions.rows) == [hash_session_token(token)]


@pytest.mark.parametrize("override", [{"username": "nobody"}, {"password": "WrongPassword1!"}])
def test_login_failure(client, override):
    client.post("/api/auth/register", json=CREDENTIALS)
    response = client.post("/api/auth/login", json=CREDENTIALS | override)
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "INVALID_CREDENTIALS"
    assert "set-cookie" not in response.headers


def test_me_and_logout(client, sessions):
    login(client)
    assert client.get("/api/auth/me").json()["data"]["username"] == "hong"
    response = client.post("/api/auth/logout")
    assert response.json() == {"success": True, "data": None, "error": None}
    assert sessions.rows == {}
    assert client.get("/api/auth/me").status_code == 401


@pytest.mark.parametrize("method,path", [("get", "/api/auth/me"), ("post", "/api/auth/logout")])
@pytest.mark.parametrize("token", [None, "forged-token"])
def test_requires_authentication(client, method, path, token):
    if token:
        client.cookies.set("session_id", token)
    response = client.request(method, path)
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_expired_session(client, sessions):
    login(client)
    next(iter(sessions.rows.values())).expires_at = "2000-01-01T00:00:00Z"
    assert client.get("/api/auth/me").status_code == 401
    assert sessions.rows == {}


def test_long_password_is_not_truncated():
    password_hash = hash_password("a" * 100)
    assert not verify_password("a" * 72, password_hash)


def test_post_from_unknown_origin_is_rejected(client, users):
    response = client.post(
        "/api/auth/register", json=CREDENTIALS, headers={"origin": "https://evil.example"}
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"
    assert users.rows == []


def test_post_from_allowed_origin(client):
    response = client.post(
        "/api/auth/register", json=CREDENTIALS, headers={"origin": "http://localhost:8000"}
    )
    assert response.status_code == 201
