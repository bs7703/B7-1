import { ApiError } from "./client.js";

// Public demo credentials only. Never use real account passwords here.
export async function mockLogin({ username, password }) {
  
  await new Promise((resolve) =>
    setTimeout(resolve, username === "slow_user" ? 3000 : 800),
  );

  if (username === "server_error") {
    throw new ApiError("데이터 처리에 실패했습니다.", "DB_ERROR", 500);
  }

  if (username === "network_error") {
    throw new ApiError(
      "서버에 연결할 수 없습니다. 연결 상태를 확인하고 다시 시도해 주세요.",
      "NETWORK_ERROR",
    );
  }

  if (username === "timeout_user") {
    throw new ApiError(
      "요청 시간이 초과되었습니다. 다시 시도해 주세요.",
      "REQUEST_TIMEOUT",
    );

  }

  if (
    !["demo_user", "slow_user"].includes(username) ||
    password !== "DemoPass123!"
  ) {
    throw new ApiError(
      "아이디 또는 비밀번호가 일치하지 않습니다.",
      "INVALID_CREDENTIALS",
      401,
    );
  }

  return { user_id: 1, username };
}
