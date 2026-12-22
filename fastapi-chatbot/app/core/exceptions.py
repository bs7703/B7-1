"""서비스 전역에서 사용하는 예외. 상태 코드와 오류 코드는 common/errors.md를 따른다."""

from app.schemas.common import ErrorCode


class AppError(Exception):
    status_code = 500
    code = ErrorCode.INTERNAL_ERROR
    message = "일시적인 오류가 발생했습니다."

    def __init__(self, message: str | None = None):
        if message:
            self.message = message
        super().__init__(self.message)


class BadRequestError(AppError):
    status_code = 400
    code = ErrorCode.BAD_REQUEST
    message = "잘못된 요청입니다."


class InvalidCredentialsError(AppError):
    status_code = 401
    code = ErrorCode.INVALID_CREDENTIALS
    message = "아이디 또는 비밀번호가 올바르지 않습니다."


class UnauthorizedError(AppError):
    status_code = 401
    code = ErrorCode.UNAUTHORIZED
    message = "로그인이 필요합니다."


class ForbiddenError(AppError):
    status_code = 403
    code = ErrorCode.FORBIDDEN
    message = "허용되지 않은 요청입니다."


class UsernameExistsError(AppError):
    status_code = 409
    code = ErrorCode.USERNAME_EXISTS
    message = "이미 사용 중인 아이디입니다."


class DatabaseError(AppError):
    status_code = 500
    code = ErrorCode.DB_ERROR
    message = "데이터 처리 중 오류가 발생했습니다."


class AIAPIError(AppError):
    status_code = 502
    code = ErrorCode.AI_API_ERROR
    message = "AI 서비스에 문제가 있습니다. 잠시 후 다시 시도해 주세요."


class AIRateLimitError(AppError):
    status_code = 503
    code = ErrorCode.AI_RATE_LIMIT
    message = "AI 사용량이 많습니다. 잠시 후 다시 시도해 주세요."


class AITimeoutError(AppError):
    status_code = 504
    code = ErrorCode.AI_TIMEOUT
    message = "AI 응답 시간이 초과되었습니다."
