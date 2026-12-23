from datetime import datetime
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_chat_repository, get_current_user
from app.main import app


class FakeChats:
    """B의 chat_repository가 준비되기 전에 사용하는 인메모리 대역."""

    def __init__(self, owners):
        self.rows = [
            SimpleNamespace(
                id=number,
                user_id=user_id,
                question=f"q{number}",
                answer=f"a{number}",
                created_at=datetime(2026, 12, 13, 6, 30),
            )
            for number, user_id in enumerate(owners, start=1)
        ]

    def get_user_chats(self, user_id, limit=20, before_id=None):
        rows = [
            c
            for c in reversed(self.rows)
            if c.user_id == user_id and (before_id is None or c.id < before_id)
        ]
        return rows[:limit]


@pytest.fixture
def client():
    chats = FakeChats(owners=[1, 2, 1, 2, 1])
    app.dependency_overrides[get_chat_repository] = lambda: chats
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1)
    yield TestClient(app)
    app.dependency_overrides.clear()


def fetch(client, query=""):
    return client.get(f"/api/me/chats{query}").json()["data"]


def ids(data):
    return [item["chat_id"] for item in data["items"]]


def test_returns_only_my_chats_newest_first(client):
    data = fetch(client, "?user_id=2")  # 요청의 user_id는 무시된다.
    assert ids(data) == [5, 3, 1]
    assert data["next_cursor"] is None
    assert data["items"][0]["created_at"] == "2026-12-13T06:30:00Z"


def test_cursor_pagination(client):
    first = fetch(client, "?limit=2")
    assert ids(first) == [5, 3]
    assert first["next_cursor"] == 3
    second = fetch(client, f"?limit=2&before_id={first['next_cursor']}")
    assert ids(second) == [1]
    assert second["next_cursor"] is None


def test_exact_page_has_no_cursor(client):
    assert fetch(client, "?limit=3")["next_cursor"] is None


def test_empty_history(client):
    assert fetch(client, "?before_id=1") == {"items": [], "next_cursor": None}


@pytest.mark.parametrize("query", ["?limit=0", "?limit=101", "?before_id=0", "?limit=abc"])
def test_invalid_query(client, query):
    response = client.get(f"/api/me/chats{query}")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_login_required(client):
    del app.dependency_overrides[get_current_user]
    assert client.get("/api/me/chats").status_code == 401
