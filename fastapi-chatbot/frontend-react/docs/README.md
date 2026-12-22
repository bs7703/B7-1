# 프론트엔드 테스트 가이드

로그인·회원가입·채팅의 모의 테스트와 실제 서버 연결을 확인하기 위한 안내입니다. 공개 데모 비밀번호 `DemoPass123!`을 사용합니다.

## 문서 안내

| 문서 | 확인할 내용 |
| --- | --- |
| [로그인 테스트](login-testing.md) | 성공·실패 계정, 입력값 검증, 로딩과 화면 이동 |
| [회원가입 테스트](register-testing.md) | 비밀번호 확인 안내, 중복 아이디, 가입 후 로그인 이동 |
| [로그인 유지·접근 제한 테스트](session-testing.md) | 새로고침 복원, `/chat` 보호, 로그아웃, 실제 세션 확인 |
| [채팅 테스트](chat-testing.md) | 모의·실제 분기, 2000자 제한, 오류·재전송·취소 |

## 개발 서버 실행

아래 명령은 `fastapi-chatbot/frontend-react` 폴더에서 실행합니다.

1. 의존성을 아직 설치하지 않았다면 `npm install`을 실행합니다.
2. `.env.example`을 `.env.local`로 복사합니다. 기존 `.env.local`이 있으면 아래 설정만 수정합니다.

   ```env
   VITE_USE_MOCK_AUTH=true
   VITE_USE_MOCK_CHAT=true
   ```

3. 개발 서버를 실행합니다.

   ```sh
   npm run dev
   ```

4. 터미널에 출력된 Local 주소를 엽니다. 예를 들어 `http://localhost:5173/`이라면 로그인은 `/login`, 회원가입은 `/register`에서 확인합니다.
5. 로그인 화면에 **“데모 모드입니다”** 안내가 표시되는지 확인합니다.

환경 변수를 변경했다면 개발 서버를 종료하고 다시 실행해야 합니다.

## 모드별 동작

| 실행 환경 | 로그인 | 회원가입 |
| --- | --- | --- |
| `npm run dev` + `VITE_USE_MOCK_AUTH=true` | 모의 로그인 | 모의 가입 |
| `npm run dev` + 설정 없음 또는 `true` 이외의 값 | 실제 로그인 API 요청 | 실제 회원가입 API 요청 |
| `npm run build` 후 `npm run preview` | 실제 로그인 API 요청 | 실제 회원가입 API 요청 |

로그인과 회원가입 모두 실제 요청 분기가 구현되어 있습니다. 실제 서버 응답을 확인하려면 백엔드 API 구현과 `/api` 연결 설정이 필요합니다.

## 자동 검사

```sh
npm run lint
npm run build
node tests/auth.test.js
node tests/session.test.js
node tests/mock-session.test.js
node tests/register.test.js
node tests/chat.test.js
node tests/mock-chat.test.js
```

| 명령 | 검사 범위 |
| --- | --- |
| `npm run lint` | JavaScript·JSX와 React Hooks 규칙 |
| `npm run build` | 운영 빌드 가능 여부 |
| `node tests/auth.test.js` | 공통 HTTP 처리, 모의 로그인, 모의 가입 성공·중복 처리 |
| `node tests/session.test.js` | 모의 저장소, 실제 세션 요청 규격, 미인증 접근 제한, 오류 재시도, 로그아웃 후 뒤로가기 |
| `node tests/mock-session.test.js` | Vite 개발 모드에서 모의 로그인 저장·복원·로그아웃·접근 제한 통합 검사 |
| `node tests/register.test.js` | 실제 가입 요청 필드, HTTP 201, 응답 스키마, 오류 처리 검사 |
| `node tests/chat.test.js` | 실제 채팅 요청·응답 계약, 입력 제한, 오류·타임아웃·취소 검사 |
| `node tests/mock-chat.test.js` | 인증과 독립적인 모의 채팅 분기, 모의 오류·취소·타임아웃 검사 |

자동 테스트는 실제 백엔드를 호출하지 않습니다. 입력 검증, 버튼, 포커스, 화면 이동, 모바일 배치는 각 문서의 브라우저 체크리스트로 별도 확인합니다.

## 상태 초기화와 제한

- 모의 가입 아이디는 현재 브라우저 페이지 실행 중 메모리에만 남습니다. 화면 이동 시 유지되며 새로고침하면 초기화됩니다.
- 모의 가입은 비밀번호를 저장하지 않습니다. **모의 가입한 계정으로는 로그인할 수 없으며**, 로그인 테스트에는 `demo_user / DemoPass123!`을 사용합니다.
- 모의 로그인과 가입은 실제 계정이나 인증 쿠키를 만들지 않습니다.
- 모의 로그인 사용자 정보는 `sessionStorage`에 저장되어 같은 탭의 새로고침 후에도 유지됩니다. 비밀번호나 토큰은 저장하지 않습니다. 로그아웃하면 삭제됩니다.
- `/chat`은 라우트의 `loader`에서 사용자 확인을 마친 후 표시합니다. 실제 환경에서는 저장소 대신 `/api/auth/me`로 서버 세션을 확인합니다.
- 채팅도 모의·실제 요청 분기가 있습니다. `VITE_USE_MOCK_CHAT`으로 별도 선택하며 운영 빌드는 실제 API를 사용합니다. 프론트 접근 제한과 별도로 서버 API에서도 인증을 검사해야 합니다.
- 개발 중 코드를 수정하면 모듈이 다시 로드되어 테스트 상태가 달라질 수 있습니다. 재현이 필요하면 새로고침 후 같은 순서로 진행합니다.
