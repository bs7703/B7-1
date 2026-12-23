import logging
from datetime import datetime
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import get_ai_service, get_chat_repository, get_current_user
from app.core.exceptions import AIRateLimitError, AITimeoutError
from app.main import app


class FakeChats:
    """B의 chat_repository가 준비되기 전에 사용하는 인메모리 대역."""

    def __init__(self):
        self.rows = []

    def get_recent_chats(self, user_id, limit=5):
        return [c for c in self.rows if c.user_id == user_id][-limit:]

    def save_chat(self, user_id, question, answer, request_id):
        chat = SimpleNamespace(
            id=len(self.rows) + 1,
            user_id=user_id,
            question=question,
            answer=answer,
            created_at=datetime(2026, 12, 13, 6, 30),
            request_id=request_id,
        )
        self.rows.append(chat)
        return chat


class FakeAI:
    """D의 ai_service가 준비되기 전에 사용하는 대역."""

    def __init__(self):
        self.answer = "답변"
        self.error = None
        self.messages = None

    def generate_ai_response(self, messages, request_id, user_id):
        self.messages = messages
        if self.error:
            raise self.error
        return self.answer


@pytest.fixture
def chats():
    return FakeChats()


@pytest.fixture
def ai():
    return FakeAI()


@pytest.fixture
def client(chats, ai):
    app.dependency_overrides[get_chat_repository] = lambda: chats
    app.dependency_overrides[get_ai_service] = lambda: ai
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1, username="hong")
    yield TestClient(app)
    app.dependency_overrides.clear()


def ask(client, question="FastAPI가 무엇인가요?"):
    return client.post("/api/chat", json={"question": question})


def test_answer_is_saved_and_returned(client, chats, caplog):
    caplog.set_level(logging.INFO)
    response = ask(client, "  FastAPI가 무엇인가요?  ")
    assert response.status_code == 200
    assert response.json()["data"] == {
        "chat_id": 1,
        "question": "FastAPI가 무엇인가요?",
        "answer": "답변",
        "created_at": "2026-12-13T06:30:00Z",
    }
    assert chats.rows[0].request_id
    assert "db_save_success" in caplog.text
    assert "FastAPI가" not in caplog.text


def test_context_has_last_five_chats_of_same_user(client, chats, ai):
    chats.save_chat(2, "다른 사용자 질문", "다른 사용자 답변", "r")
    for number in range(7):
        chats.save_chat(1, f"q{number}", f"a{number}", "r")
    ask(client, "현재 질문")
    assert [m["role"] for m in ai.messages] == ["user", "assistant"] * 5 + ["user"]
    assert ai.messages[0]["content"] == "q2"
    assert ai.messages[-1]["content"] == "현재 질문"
    assert all("다른 사용자" not in m["content"] for m in ai.messages)


@pytest.mark.parametrize("question", ["", "   ", "a" * 2001, 123])
def test_invalid_question(client, ai, question):
    response = ask(client, question)
    assert response.status_code == 422
    assert ai.messages is None


def test_question_length_is_checked_after_trim(client):
    assert ask(client, " " + "a" * 2000 + " ").status_code == 200


@pytest.mark.parametrize(
    "error,status,code",
    [
        (AITimeoutError(), 504, "AI_TIMEOUT"),
        (httpx.ReadTimeout("slow"), 504, "AI_TIMEOUT"),
        (AIRateLimitError(), 503, "AI_RATE_LIMIT"),
        (RuntimeError("s3cr3t-value"), 502, "AI_API_ERROR"),
    ],
)
def test_ai_failure_is_not_saved(client, chats, ai, error, status, code):
    ai.error = error
    response = ask(client)
    assert response.status_code == status
    assert response.json()["error"]["code"] == code
    assert "s3cr3t-value" not in response.text
    assert chats.rows == []
    ai.error = None
    assert ask(client).status_code == 200  # 실패 후에도 서비스는 계속 동작한다.


def test_empty_answer(client, chats, ai):
    ai.answer = "  "
    assert ask(client).status_code == 502
    assert chats.rows == []


def test_db_save_failure(client, chats, caplog):
    def fail(*_):
        raise SQLAlchemyError("s3cr3t-value")

    chats.save_chat = fail
    response = ask(client)
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "DB_ERROR"
    assert "db_save_failed" in caplog.text
    assert "s3cr3t-value" not in caplog.text


def test_login_required(client, ai):
    del app.dependency_overrides[get_current_user]
    response = ask(client)
    assert response.status_code == 401
    assert ai.messages is None


def test_unknown_origin(client, ai):
    response = client.post(
        "/api/chat", json={"question": "q"}, headers={"origin": "https://evil.example"}
    )
    assert response.status_code == 403
    assert ai.messages is None
