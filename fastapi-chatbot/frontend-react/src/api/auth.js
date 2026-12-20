import { ApiError, request } from "./client.js";

// Mock responses require an explicit development setting; production uses the server.
export const isMockAuth =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_AUTH === "true";

export async function login(credentials) {
  const user = isMockAuth
    ? await (await import("./mockAuth.js")).mockLogin(credentials)
    : await request("/api/auth/login", { method: "POST", body: credentials });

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

  return user;
}
