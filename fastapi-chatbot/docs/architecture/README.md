# 아키텍처

- Router가 HTTP 계약을 처리한다.
- Service가 인증·문맥·AI 흐름을 조율한다.
- Repository가 SQLAlchemy 영속성을 담당한다.
- 모든 응답은 공통 success/data/error 형식을 사용한다.
- 요청마다 X-Request-ID가 생성되며 대화 저장값과 로그에 사용된다.
