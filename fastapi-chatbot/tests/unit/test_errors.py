import json
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel
from sqlalchemy.exc import SQLAlchemyError

from app.api.errors import register_exception_handlers
from app.core import exceptions
from app.schemas.common import ErrorCode, ErrorResponse

SCHEMA_DIR = Path(__file__).parents[2] / "docs/api-contracts/schemas/common"
SENSITIVE = "s3cr3t-value"


class Body(BaseModel):
    name: str


app = FastAPI()
register_exception_handlers(app)


@app.post("/body")
def body(payload: Body):
    return payload


@app.get("/raise/{name}")
def raise_error(name: str):
    if name == "db":
        raise SQLAlchemyError(SENSITIVE)
    if name == "crash":
        raise RuntimeError(SENSITIVE)
    raise getattr(exceptions, name)()


client = TestClient(app, raise_server_exceptions=False)


def assert_error(response, status, code):
    assert response.status_code == status
    assert ErrorResponse.model_validate(response.json()).error.code == code


def test_error_codes_match_contract():
    schema = json.loads((SCHEMA_DIR / "error.schema.json").read_text(encoding="utf-8"))
    assert {code.value for code in ErrorCode} == set(schema["properties"]["code"]["enum"])


@pytest.mark.parametrize(
    "name,status,code",
    [
        ("BadRequestError", 400, ErrorCode.BAD_REQUEST),
        ("InvalidCredentialsError", 401, ErrorCode.INVALID_CREDENTIALS),
        ("UnauthorizedError", 401, ErrorCode.UNAUTHORIZED),
        ("ForbiddenError", 403, ErrorCode.FORBIDDEN),
        ("UsernameExistsError", 409, ErrorCode.USERNAME_EXISTS),
        ("DatabaseError", 500, ErrorCode.DB_ERROR),
        ("AIAPIError", 502, ErrorCode.AI_API_ERROR),
        ("AIRateLimitError", 503, ErrorCode.AI_RATE_LIMIT),
        ("AITimeoutError", 504, ErrorCode.AI_TIMEOUT),
    ],
)
def test_app_errors(name, status, code):
    assert_error(client.get(f"/raise/{name}"), status, code)


def test_validation_error_does_not_echo_input():
    response = client.post("/body", json={"password": "secret-input"})
    assert_error(response, 422, ErrorCode.VALIDATION_ERROR)
    assert "secret-input" not in response.text


def test_invalid_json():
    response = client.post("/body", content="{", headers={"content-type": "application/json"})
    assert_error(response, 400, ErrorCode.BAD_REQUEST)


def test_unknown_path():
    assert_error(client.get("/nope"), 404, ErrorCode.BAD_REQUEST)


@pytest.mark.parametrize(
    "name,code", [("db", ErrorCode.DB_ERROR), ("crash", ErrorCode.INTERNAL_ERROR)]
)
def test_internal_details_are_hidden(name, code, caplog):
    response = client.get(f"/raise/{name}")
    assert_error(response, 500, code)
    assert SENSITIVE not in response.text
    assert SENSITIVE not in caplog.text
