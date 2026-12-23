"""채팅 요청/응답 스키마 (docs/api-contracts/schemas/chat 계약)."""

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import UtcDatetime


class ChatRequest(BaseModel):
    # 양쪽 공백을 제거한 뒤 길이를 검사하므로 공백만 있는 입력은 거절된다.
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)

    question: str = Field(min_length=1, max_length=2000)


class Chat(BaseModel):
    chat_id: int = Field(ge=1)
    question: str
    answer: str
    created_at: UtcDatetime
