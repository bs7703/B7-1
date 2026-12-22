import { ApiError, request } from "./client.js";
import { clearMockSession, readMockSession, saveMockSession } from "./mockSession.js";

// Mock responses require an explicit development setting; production uses the server.
export const isMockAuth =
  import.meta.env?.DEV === true && import.meta.env.VITE_USE_MOCK_AUTH === "true";

function validateUser(user) {
  if (
    !Number.isInteger(user?.user_id) ||
    user.user_id < 1 ||
    typeof user.username !== "string" ||
    !user.username
  ) {
    throw new ApiError(
      "로그인 응답을 확인할 수 없습니다. 다시 시도해 주세요.",
      "INVALID_RESPONSE",
    );
  }
  return { user_id: user.user_id, username: user.username };
}

function withMockStorage(operation) {
  try {
    return operation();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      "브라우저의 세션 저장소에 접근할 수 없습니다. 저장소 설정을 확인하고 다시 시도해 주세요.",
      "SESSION_STORAGE_ERROR",
    );
  }
}

export async function getCurrentUser() {
  if (isMockAuth) return withMockStorage(() => readMockSession());

  try {
    // 실제 인증은 브라우저 저장값이 아니라 서버의 세션 쿠키로 확인합니다.
    return validateUser(await request("/api/auth/me", { cache: "no-store" }));
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function logout() {
  if (isMockAuth) {
    withMockStorage(() => clearMockSession());
    return;
  }

  try {
    await request("/api/auth/logout", { method: "POST" });
  } catch (error) {
    // 이미 만료된 세션이라면 로그아웃한 상태로 처리합니다.
    if (error.status !== 401) throw error;
  }
}

export async function register({ username, password }) {
  if (!isMockAuth) {
    throw new ApiError(
      "현재 회원가입은 개발 환경의 모의 모드에서만 사용할 수 있습니다.",
      "MOCK_AUTH_DISABLED",
    );
  }

  return (await import("./mockAuth.js")).mockRegister({ username, password });
}

export async function login(credentials) {
  const user = isMockAuth
    ? await (await import("./mockAuth.js")).mockLogin(credentials)
    : await request("/api/auth/login", { method: "POST", body: credentials });

  const publicUser = validateUser(user);
  if (isMockAuth) withMockStorage(() => saveMockSession(publicUser));
  return publicUser;
}
