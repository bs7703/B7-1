"""인증 요청/응답 스키마 (docs/api-contracts/schemas/auth 계약)."""

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import UtcDatetime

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
    created_at: UtcDatetime
