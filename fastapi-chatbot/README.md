# FastAPI Chatbot — Team Skeleton

이 저장소는 전체 기능 구현본이 아니라 팀원이 병렬 작업할 수 있도록 만든 최소 뼈대입니다.
API 규격과 역할 분리는 먼저 `docs/api-contracts/`와 `docs/TEAM_DIVISION.md`를 기준으로 합니다.

## 먼저 읽을 문서

- `docs/TEAM_DIVISION.md` — 담당 영역과 작업 경계
- `docs/DEVELOPMENT_PLAN.md` — 구현 순서와 인수 기준
- `docs/api-contracts/README.md` — 공통 API 계약 요약
- `docs/api-contracts/openapi.json` — API 진입점

## 빠른 준비

```bash
cd fastapi-chatbot
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

## 로컬 실행

```bash
uvicorn app.main:app --reload
```

확인:

- Health: `http://localhost:8000/api/health`
- Skeleton: `http://localhost:8000/`

## 현재 구현 상태

| 영역 | 상태 |
|---|---|
| 백엔드 API, 스키마, 인증, 공통 오류 처리 | 구현 완료 (가짜 저장소·AI로 테스트) |
| DB 저장소 (`app/repositories`) | 구현 전 |
| AI 호출 (`app/services/ai_service.py`) | 구현 전 |

DB와 AI가 구현되기 전에는 `/api/health`를 제외한 기능이 실제 서버에서 동작하지 않습니다.

## API 명세

상세 계약은 `docs/api-contracts/`에 있습니다.

| 메서드 | 경로 | 인증 | 성공 | 설명 |
|---|---|---|---|---|
| POST | `/api/auth/register` | 불필요 | 201 | 회원가입 |
| POST | `/api/auth/login` | 불필요 | 200 | 로그인, `session_id` 쿠키 발급 |
| POST | `/api/auth/logout` | 필요 | 200 | 세션 삭제, 쿠키 만료 |
| GET | `/api/auth/me` | 필요 | 200 | 현재 사용자 |
| POST | `/api/chat` | 필요 | 200 | 질문하고 AI 답변 받기 |
| GET | `/api/me/chats` | 필요 | 200 | 내 대화 기록 |
| GET | `/api/health` | 불필요 | 200 | 서버 상태 |

### 공통 응답 형식

```json
{"success": true, "data": {}, "error": null}
{"success": false, "data": null, "error": {"code": "UNAUTHORIZED", "message": "로그인이 필요합니다."}}
```

### 회원가입 / 로그인

`username`은 영문·숫자·밑줄 3~30자, `password`는 8~128자입니다.

```json
// POST /api/auth/register, /api/auth/login 요청
{"username": "hong", "password": "ExamplePassword123!"}

// 회원가입 응답 (201)
{"success": true, "data": {"user_id": 1, "username": "hong", "created_at": "2026-12-13T06:00:00Z"}, "error": null}

// 로그인, /api/auth/me 응답 (200)
{"success": true, "data": {"user_id": 1, "username": "hong"}, "error": null}

// 로그아웃 응답 (200, 요청 본문 없음)
{"success": true, "data": null, "error": null}
```

### 질문하기

`question`은 양쪽 공백 제거 후 1~2000자입니다. 같은 사용자의 최근 대화 5쌍을 문맥으로 함께 보냅니다.

```json
// POST /api/chat 요청
{"question": "FastAPI가 무엇인가요?"}

// 응답 (200)
{"success": true, "data": {"chat_id": 101, "question": "FastAPI가 무엇인가요?", "answer": "Python 기반 웹 API 프레임워크입니다.", "created_at": "2026-12-13T06:30:00Z"}, "error": null}
```

### 내 대화 기록

`GET /api/me/chats?limit=20&before_id=101`. `limit`은 1~100(기본 20), `before_id`는 선택입니다.

```json
{"success": true, "data": {"items": [{"chat_id": 100, "question": "...", "answer": "...", "created_at": "2026-12-13T06:20:00Z"}], "next_cursor": null}, "error": null}
```

### 오류 코드

| HTTP | code | 상황 |
|---|---|---|
| 400 | `BAD_REQUEST` | 깨진 JSON, 기타 잘못된 요청 (없는 경로는 404) |
| 401 | `INVALID_CREDENTIALS` | 로그인 정보 불일치 |
| 401 | `UNAUTHORIZED` | 미인증, 만료된 세션 |
| 403 | `FORBIDDEN` | 허용되지 않은 Origin |
| 409 | `USERNAME_EXISTS` | 중복 아이디 |
| 422 | `VALIDATION_ERROR` | 입력 검증 실패 |
| 500 | `DB_ERROR` / `INTERNAL_ERROR` | DB 오류 / 예상하지 못한 오류 |
| 502 | `AI_API_ERROR` | AI 호출 오류, 빈 답변 |
| 503 | `AI_RATE_LIMIT` | AI 사용량 제한 |
| 504 | `AI_TIMEOUT` | AI 응답 시간 초과 |

## 팀 구성원 역할 및 작업 요약

| 역할 | 담당자 | 담당 영역 | 작업 요약 |
|---|---|---|---|
| C 백엔드 | 박지희 | 라우터, 스키마, 인증, 서비스 | 공통 응답·예외 처리, 세션 인증 API, 채팅 API, 대화 기록 조회 API, 관련 테스트 |

## 기본 검증

```bash
pip install -r requirements-dev.txt
pytest -q
```
