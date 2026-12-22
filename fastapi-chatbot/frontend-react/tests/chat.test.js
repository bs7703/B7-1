import assert from "node:assert/strict";
import { test } from "node:test";
import { sendQuestion } from "../src/api/chat.js";
import { isChat } from "../src/api/chatResponse.js";

const chat = { chat_id: 11, question: "안녕하세요", answer: "반갑습니다.", created_at: "2026-12-13T06:30:00Z" };
const success = (data = chat) => ({ success: true, data, error: null });

test("real chat sends only a trimmed question and validates the saved conversation", async (t) => {
  t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/api/chat");
    assert.equal(options.method, "POST");
    assert.equal(options.credentials, "same-origin");
    assert.deepEqual(JSON.parse(options.body), { question: chat.question });
    return Response.json(success());
  });
  assert.deepEqual(await sendQuestion({ question: "  안녕하세요  ", user_id: 999, messages: [] }), chat);
});

test("invalid questions never reach the server and Unicode length uses code points", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async (path, options) => {
    const question = JSON.parse(options.body).question;
    return Response.json(success({ ...chat, question }));
  });
  for (const question of ["", " \n\t ", null, 123, "a".repeat(2001), "😀".repeat(2001)]) {
    await assert.rejects(sendQuestion({ question }), { code: "VALIDATION_ERROR", status: 422 });
  }
  assert.equal(fetchMock.mock.callCount(), 0);
  const boundary = "😀".repeat(2000);
  assert.equal((await sendQuestion({ question: `  ${boundary}\n` })).question, boundary);
  assert.equal((await sendQuestion({ question: "첫 줄\n둘째 줄" })).question, "첫 줄\n둘째 줄");
});

test("wrong status, response shape and mismatched question are rejected", async (t) => {
  let payload = success();
  let status = 200;
  t.mock.method(globalThis, "fetch", async () => Response.json(payload, { status }));
  status = 201;
  await assert.rejects(sendQuestion({ question: chat.question }), { code: "INVALID_RESPONSE", status: 201 });
  status = 200;
  for (const invalid of [
    null, {}, [], { ...chat, chat_id: 0 }, { ...chat, chat_id: 1.5 },
    { ...chat, question: "" }, { ...chat, question: "a".repeat(2001) },
    { ...chat, answer: "" }, { ...chat, answer: 123 },
    { ...chat, created_at: "2026-02-30T06:30:00Z" },
    { ...chat, created_at: "2026-12-13T15:30:00+09:00" },
    { ...chat, user_id: 1 }, { ...chat, question: "다른 질문" },
  ]) {
    payload = success(invalid);
    await assert.rejects(sendQuestion({ question: chat.question }), { code: "INVALID_RESPONSE" });
  }
  for (const invalid of [{ success: true, data: chat }, { ...success(), error: {} }, { ...success(), extra: 1 }]) {
    payload = invalid;
    await assert.rejects(sendQuestion({ question: chat.question }), { code: "INVALID_RESPONSE" });
  }
  // 답변 길이에는 계약상 최댓값이 없습니다.
  assert.equal(isChat({ ...chat, answer: "a".repeat(10000) }), true);
});

test("all documented server errors retain status and code without automatic retry", async (t) => {
  let status;
  let code;
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({
    success: false, data: null, error: { code, message: "서버 안내" },
  }, { status }));
  const cases = [[400, "BAD_REQUEST"], [401, "UNAUTHORIZED"], [403, "FORBIDDEN"],
    [422, "VALIDATION_ERROR"], [500, "DB_ERROR"], [500, "INTERNAL_ERROR"],
    [502, "AI_API_ERROR"], [503, "AI_RATE_LIMIT"], [504, "AI_TIMEOUT"]];
  for ([status, code] of cases) {
    await assert.rejects(sendQuestion({ question: chat.question }), { code, status, message: "서버 안내" });
  }
  assert.equal(fetchMock.mock.callCount(), cases.length);
});

test("network failure stays a failure instead of falling back to a mock reply", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw new TypeError("offline"); });
  await assert.rejects(sendQuestion({ question: chat.question }), { code: "NETWORK_ERROR" });
  assert.equal(fetchMock.mock.callCount(), 1);
});

test("an already cancelled request is not sent", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json(success()));
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(sendQuestion({ question: chat.question }, { signal: controller.signal }), { code: "REQUEST_ABORTED" });
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("in-flight cancellation is distinct from the frontend timeout", async (t) => {
  t.mock.method(globalThis, "fetch", (path, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  }));
  const controller = new AbortController();
  const pending = sendQuestion({ question: chat.question }, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { code: "REQUEST_ABORTED" });
  await assert.rejects(sendQuestion({ question: chat.question }, { timeoutMs: 10 }), { code: "REQUEST_TIMEOUT" });
});

test("cancellation during response-body reading is not reported as invalid JSON", async (t) => {
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async (path, { signal }) => ({
    status: 200,
    ok: true,
    json: () => new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      controller.abort();
    }),
  }));
  await assert.rejects(sendQuestion({ question: chat.question }, { signal: controller.signal }), { code: "REQUEST_ABORTED" });
});
