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

## 현재 뼈대 범위

- FastAPI 앱 생성
- 헬스 체크 라우터 연결
- 팀 작업용 폴더 구조
- API 계약 문서와 환경 예시

현재 회원가입, 세션, DB, AI 및 프론트 구현은 팀원이 담당 영역별로 채워 넣는 작업입니다.

## 기본 검증

```bash
pip install -r requirements-dev.txt
pytest -q
```
