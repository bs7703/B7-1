# 개발 계획

## 구현 순서

1. 팀원별 브랜치 생성 및 담당 폴더 확인
2. `app/db`, `app/models`, `app/repositories`에서 SQLite 기반 데이터 계층 구현
3. `app/core/security.py`, `app/api/deps.py`, 인증 라우터에서 세션 구현
4. AI 문맥·호출 및 대화 저장 서비스 구현
5. Jinja 템플릿과 정적 파일에 화면 구현
6. 계약별 단위 및 통합 테스트 추가

## 담당별 시작 작업

- 프론트: `frontend/templates`, `frontend/static`, API 계약의 auth/chat/history 문서
- 데이터베이스: `app/db`, `app/models`, `app/repositories`, repository 내부 계약
- 백엔드: `app/api`, `app/schemas`, `app/services`, 공통 HTTP 규칙
- 총괄·로그·AI: `app/core/request_id.py`, `app/core/logging.py`, AI 관련 서비스

## 인수 기준

- 요청과 응답은 `docs/api-contracts/`의 success/data/error 규격 준수
- 각 기능은 담당 외 공통 인터페이스를 변경하지 않고 구현
- 비밀번호와 세션 원문을 로그 또는 공개 응답에 노출하지 않음
- 추가 API 및 스키마 변경은 계약 문서와 구현을 같은 변경에서 갱신
- 기능 브랜치는 관련 테스트와 실행 방법을 포함
