import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("mock chat works independently from auth and supports failures, cancellation and timeout", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw new Error("Mock chat must not call the backend"); });
  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    configFile: false,
    envDir: false,
    define: {
      "import.meta.env.VITE_USE_MOCK_CHAT": JSON.stringify("true"),
      "import.meta.env.VITE_USE_MOCK_AUTH": JSON.stringify("false"),
    },
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
  });
  t.after(() => server.close());
  const { sendQuestion, isMockChat } = await server.ssrLoadModule("/src/api/chat.js");
  const { isMockAuth } = await server.ssrLoadModule("/src/api/auth.js");
  assert.equal(isMockChat, true);
  assert.equal(isMockAuth, false);
  const chat = await sendQuestion({ question: "  질문입니다  " });
  assert.equal(chat.question, "질문입니다");
  assert.ok(Number.isInteger(chat.chat_id) && chat.chat_id > 0);
  assert.ok(chat.answer.length > 0 && Number.isFinite(Date.parse(chat.created_at)));
  await Promise.all([
    ["server_error", "DB_ERROR", 500], ["network_error", "NETWORK_ERROR", 0],
    ["ai_error", "AI_API_ERROR", 502], ["rate_limit", "AI_RATE_LIMIT", 503],
    ["ai_timeout", "AI_TIMEOUT", 504], ["session_expired", "UNAUTHORIZED", 401],
  ].map(async ([question, code, status]) => {
    await assert.rejects(sendQuestion({ question }), { code, status });
  }));
  const controller = new AbortController();
  const pending = sendQuestion({ question: "slow_reply" }, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { code: "REQUEST_ABORTED" });
  await assert.rejects(sendQuestion({ question: "slow_reply" }, { timeoutMs: 10 }), { code: "REQUEST_TIMEOUT" });
  assert.equal(fetchMock.mock.callCount(), 0);
});
