import { ApiError } from "./client.js";

export const MOCK_SESSION_KEY = "chatbot.mock-session.v1";

function isDemoUser(user) {
  return (
    user?.user_id === 1 && ["demo_user", "slow_user"].includes(user.username)
  );
}

// 개발용 화면 상태만 보관합니다. 실제 인증 토큰이나 비밀번호는 저장하지 않습니다.
export function saveMockSession(user, storage = globalThis.sessionStorage) {
  if (!isDemoUser(user)) {
    throw new ApiError(
      "모의 로그인 정보를 확인할 수 없습니다.",
      "INVALID_RESPONSE",
    );
  }
  storage.setItem(
    MOCK_SESSION_KEY,
    JSON.stringify({ user_id: user.user_id, username: user.username }),
  );
}

export function readMockSession(storage = globalThis.sessionStorage) {
  const saved = storage.getItem(MOCK_SESSION_KEY);
  if (!saved) return null;

  let user;
  try {
    user = JSON.parse(saved);
  } catch {
    storage.removeItem(MOCK_SESSION_KEY);
    return null;
  }

  if (!isDemoUser(user)) {
    storage.removeItem(MOCK_SESSION_KEY);
    return null;
  }

  return { user_id: user.user_id, username: user.username };
}

export function clearMockSession(storage = globalThis.sessionStorage) {
  storage.removeItem(MOCK_SESSION_KEY);
}
