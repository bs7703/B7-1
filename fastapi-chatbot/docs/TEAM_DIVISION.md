# 팀 작업 분할

## A — 프론트

담당:
- `frontend/templates/`
- `frontend/static/css/`
- `frontend/static/js/`

기준 계약:
- `docs/api-contracts/api/auth/`
- `docs/api-contracts/api/chat/`
- `docs/api-contracts/api/history/`
- `docs/api-contracts/schemas/common/`

## B — 데이터베이스

담당:
- `app/db/`
- `app/models/`
- `app/repositories/`
- `scripts/check_logs.sql`

기준 계약:
- `docs/api-contracts/internal/repository.md`
- auth/chat/history 스키마

## C — 백엔드

담당:
- `app/api/`
- `app/schemas/`
- 인증 및 채팅 서비스 연결
- 공통 오류 변환

기준 계약:
- `docs/api-contracts/api/`
- `docs/api-contracts/common/`

## D — 통합·AI·로그

담당:
- `app/core/request_id.py`
- `app/core/logging.py`
- `app/services/ai_service.py`
- `app/services/context_builder.py`
- 헬스 및 실행 설정 점검

기준 계약:
- `docs/api-contracts/internal/ai-context.md`
- `docs/api-contracts/internal/logging.md`

## 공통 작업 규칙

- 자신의 담당 폴더 외 파일은 공개 인터페이스 합의 후 수정한다.
- API 변경 시 문서, Path Item, Schema, 구현을 함께 갱신한다.
- 팀원이 서로 다른 브랜치에서 작업할 수 있도록 공통 응답 형식을 먼저 고정한다.
