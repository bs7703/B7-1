import { ApiError, request } from "./client.js";
import { normalizeQuestion } from "./chatValidation.js";
import { isChat, isChatSuccess } from "./chatResponse.js";

export const isMockChat =
  import.meta.env?.DEV === true &&
  import.meta.env.VITE_USE_MOCK_CHAT === "true";

// 서버의 AI 제한 시간과 별개인 프론트 대기 시간입니다.
export const CHAT_TIMEOUT_MS = 60000;

export async function sendQuestion(
  { question: input },
  { signal, timeoutMs = CHAT_TIMEOUT_MS } = {},
) {
  const question = normalizeQuestion(input);
  const chat = isMockChat
    ? await (
        await import("./mockChat.js")
      ).mockSendQuestion({ question }, { signal, timeoutMs })
    : await request("/api/chat", {
        method: "POST",
        body: { question },
        signal,
        timeoutMs,
        expectedStatus: 200,
        validateResponse: isChatSuccess,
      });

  if (!isChat(chat) || chat.question !== question) {
    throw new ApiError(
      "대화 응답을 확인할 수 없습니다. 처리 결과를 확인해 주세요.",
      "INVALID_RESPONSE",
    );
  }
  return chat;
}
