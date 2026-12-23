"""질문 → 문맥 구성 → AI 호출 → 대화 저장 (docs/api-contracts/api/chat/send-question.md)."""

import logging

import httpx
from sqlalchemy.exc import SQLAlchemyError

from app.core.exceptions import AIAPIError, AppError, AITimeoutError, DatabaseError

CONTEXT_LIMIT = 5

logger = logging.getLogger(__name__)


def build_context(history, question: str) -> list[dict]:
    """history는 오래된 순서의 성공 대화. 마지막 메시지는 항상 현재 질문이다."""
    messages = []
    for chat in history[-CONTEXT_LIMIT:]:
        messages.append({"role": "user", "content": chat.question})
        messages.append({"role": "assistant", "content": chat.answer})
    messages.append({"role": "user", "content": question})
    return messages


def _generate(ai, messages: list[dict], request_id: str, user_id: int) -> str:
    try:
        answer = ai.generate_ai_response(messages, request_id, user_id)
    except AppError:
        raise
    except (TimeoutError, httpx.TimeoutException) as exc:
        raise AITimeoutError() from exc
    except Exception as exc:
        logger.error(
            "ai_call_failed request_id=%s error_type=%s", request_id, type(exc).__name__
        )
        raise AIAPIError() from exc
    if not isinstance(answer, str) or not answer.strip():
        logger.error("ai_call_failed request_id=%s error_type=EmptyAnswer", request_id)
        raise AIAPIError()
    return answer


def send_question(chats, ai, user_id: int, question: str, request_id: str):
    """AI 호출에 실패하면 저장하지 않고, 저장에 실패하면 성공을 반환하지 않는다."""
    history = chats.get_recent_chats(user_id, CONTEXT_LIMIT)
    answer = _generate(ai, build_context(history, question), request_id, user_id)
    try:
        chat = chats.save_chat(user_id, question, answer, request_id)
    except SQLAlchemyError as exc:
        logger.error(
            "db_save_failed request_id=%s user_id=%s error_code=DB_ERROR error_type=%s",
            request_id,
            user_id,
            type(exc).__name__,
        )
        raise DatabaseError() from exc
    logger.info(
        "db_save_success request_id=%s user_id=%s chat_id=%s", request_id, user_id, chat.id
    )
    return chat


def list_chats(chats, user_id: int, limit: int, before_id: int | None):
    """최신순 기록과 다음 커서를 반환한다. 하나 더 조회해 다음 페이지 유무를 판단한다."""
    rows = chats.get_user_chats(user_id, limit + 1, before_id)
    items = rows[:limit]
    next_cursor = items[-1].id if len(rows) > limit else None
    return items, next_cursor
