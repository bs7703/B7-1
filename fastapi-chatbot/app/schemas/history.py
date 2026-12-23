"""대화 기록 응답 스키마 (docs/api-contracts/schemas/history 계약)."""

from pydantic import BaseModel

from app.schemas.chat import Chat


class ChatHistory(BaseModel):
    items: list[Chat]
    next_cursor: int | None
