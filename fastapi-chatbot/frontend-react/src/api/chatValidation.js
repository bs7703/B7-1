import { ApiError } from "./client.js";

export const QUESTION_MAX_LENGTH = 2000;

export function normalizeQuestion(value) {
  const question = typeof value === "string" ? value.trim() : "";
  const length = Array.from(question).length;
  if (!length || length > QUESTION_MAX_LENGTH) {
    throw new ApiError(
      "질문은 앞뒤 공백을 제외하고 1~2000자로 입력해 주세요.",
      "VALIDATION_ERROR",
      422,
    );
  }
  return question;
}
