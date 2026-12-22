"""모든 예외를 공통 오류 JSON으로 변환한다."""

import logging
import traceback

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import (
    AppError,
    BadRequestError,
    DatabaseError,
    ForbiddenError,
    UnauthorizedError,
)
from app.schemas.common import ErrorCode, ErrorDetail, ErrorResponse

logger = logging.getLogger(__name__)


def _error_response(
    status_code: int, code: ErrorCode, message: str, headers: dict | None = None
) -> JSONResponse:
    body = ErrorResponse(error=ErrorDetail(code=code, message=message))
    return JSONResponse(body.model_dump(mode="json"), status_code=status_code, headers=headers)


def _from_app_error(exc: AppError) -> JSONResponse:
    return _error_response(exc.status_code, exc.code, exc.message)


async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
    return _from_app_error(exc)


async def handle_validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
    # 입력값(비밀번호 등)이 섞일 수 있으므로 상세 내용은 응답에 담지 않는다.
    if any(error["type"] == "json_invalid" for error in exc.errors()):
        return _from_app_error(BadRequestError("요청 본문이 올바른 JSON이 아닙니다."))
    return _error_response(422, ErrorCode.VALIDATION_ERROR, "입력값을 확인해 주세요.")


async def handle_http_error(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    error_class = {401: UnauthorizedError, 403: ForbiddenError}.get(exc.status_code)
    if error_class is None:
        error_class = BadRequestError if exc.status_code < 500 else AppError
    return _error_response(exc.status_code, error_class.code, error_class.message, exc.headers)


def _log_unexpected(event: str, request: Request, exc: Exception) -> None:
    # 예외 메시지에는 SQL 파라미터 등이 포함될 수 있어 타입과 호출 위치만 남긴다.
    frames = "".join(traceback.format_tb(exc.__traceback__))
    logger.error(
        "%s path=%s error_type=%s\n%s", event, request.url.path, type(exc).__name__, frames
    )


async def handle_db_error(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    _log_unexpected("db_error", request, exc)
    return _from_app_error(DatabaseError())


async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
    _log_unexpected("internal_error", request, exc)
    return _from_app_error(AppError())


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, handle_app_error)
    app.add_exception_handler(RequestValidationError, handle_validation_error)
    app.add_exception_handler(StarletteHTTPException, handle_http_error)
    app.add_exception_handler(SQLAlchemyError, handle_db_error)
    app.add_exception_handler(Exception, handle_unexpected_error)
