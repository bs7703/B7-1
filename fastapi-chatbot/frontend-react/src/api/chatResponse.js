import { hasExactKeys, isUtcDateTime } from "./responseValidation.js";

export function isChat(chat) {
  return (
    hasExactKeys(chat, ["chat_id", "question", "answer", "created_at"]) &&
    Number.isInteger(chat.chat_id) &&
    chat.chat_id >= 1 &&
    typeof chat.question === "string" &&
    Array.from(chat.question).length >= 1 &&
    Array.from(chat.question).length <= 2000 &&
    typeof chat.answer === "string" &&
    chat.answer.length >= 1 &&
    isUtcDateTime(chat.created_at)
  );
}

export function isChatSuccess(payload) {
  return (
    hasExactKeys(payload, ["success", "data", "error"]) &&
    payload.success === true &&
    payload.error === null &&
    isChat(payload.data)
  );
}
