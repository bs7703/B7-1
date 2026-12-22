"""인증 요청/응답 스키마 (docs/api-contracts/schemas/auth 계약)."""

from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_serializer

USERNAME_PATTERN = r"^[a-zA-Z0-9_]+$"


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    username: str = Field(min_length=3, max_length=30, pattern=USERNAME_PATTERN)
    password: str = Field(min_length=8, max_length=128)


class RegisterRequest(Credentials):
    pass


class LoginRequest(Credentials):
    pass


class User(BaseModel):
    user_id: int = Field(ge=1)
    username: str


class RegisteredUser(User):
    created_at: datetime

    @field_serializer("created_at")
    def serialize_utc(self, value: datetime) -> str:
        # SQLite에서 읽은 시간대 없는 값은 UTC로 간주한다.
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
