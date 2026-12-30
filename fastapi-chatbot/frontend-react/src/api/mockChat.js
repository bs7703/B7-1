import { ApiError } from "./client.js";

let nextChatId = 1;

function waitForReply(delay, { signal, timeoutMs }) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError("요청을 취소했습니다.", "REQUEST_ABORTED"));
      return;
    }
    const replyTimer = setTimeout(() => finish(), delay);
    const timeout = setTimeout(
      () =>
        finish(new ApiError("요청 시간이 초과되었습니다.", "REQUEST_TIMEOUT")),
      timeoutMs,
    );
    const handleAbort = () =>
      finish(new ApiError("요청을 취소했습니다.", "REQUEST_ABORTED"));
    function finish(error) {
      clearTimeout(replyTimer);
      clearTimeout(timeout);
      signal?.removeEventListener("abort", handleAbort);
      if (error) reject(error);
      else resolve();
    }
    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}

export async function mockSendQuestion({ question }, options) {
  await waitForReply(question === "slow_reply" ? 3000 : 1200, options);
  if (options.signal?.aborted)
    throw new ApiError("요청을 취소했습니다.", "REQUEST_ABORTED");

  const failures = {
    server_error: ["대화를 저장하지 못했습니다.", "DB_ERROR", 500],
    network_error: ["서버에 연결할 수 없습니다.", "NETWORK_ERROR", 0],
    ai_error: ["AI 응답을 가져오지 못했습니다.", "AI_API_ERROR", 502],
    rate_limit: [
      "AI 사용량 제한에 도달했습니다. 잠시 후 다시 시도해 주세요.",
      "AI_RATE_LIMIT",
      503,
    ],
    ai_timeout: ["AI 응답 시간이 초과되었습니다.", "AI_TIMEOUT", 504],
    session_expired: [
      "로그인 세션이 만료되었습니다. 다시 로그인해 주세요.",
      "UNAUTHORIZED",
      401,
    ],
  };
  if (Object.hasOwn(failures, question))
    throw new ApiError(...failures[question]);

  return {
    chat_id: nextChatId++,
    question,
    answer:
      "질문을 잘 받았어요! 채팅 흐름을 확인하기 위한 모의 답변입니다. 실제 AI와 연결되지는 않습니다.",
    created_at: new Date().toISOString(),
  };
}
