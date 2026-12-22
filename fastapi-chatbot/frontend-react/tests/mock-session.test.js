import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("development mock login persists across module reload and logout blocks chat", async (t) => {
  const entries = new Map();
  const descriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, String(value)),
      removeItem: (key) => entries.delete(key),
    },
  });
  t.after(() => {
    if (descriptor)
      Object.defineProperty(globalThis, "sessionStorage", descriptor);
    else delete globalThis.sessionStorage;
  });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Mock mode must not call the backend");
  });

  // Vite가 실제 개발 환경처럼 import.meta.env를 변환하도록 합니다.
  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    configFile: false,
    envDir: false,
    define: { "import.meta.env.VITE_USE_MOCK_AUTH": JSON.stringify("true") },
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
  });
  t.after(() => server.close());

  let auth = await server.ssrLoadModule("/src/api/auth.js");
  assert.equal(auth.isMockAuth, true);
  assert.equal(await auth.getCurrentUser(), null);
  const registered = await auth.register({
    username: "mock_new_user",
    password: "DemoPass123!",
    passwordConfirm: "ignored",
  });
  assert.equal(registered.username, "mock_new_user");
  assert.ok(Number.isFinite(Date.parse(registered.created_at)));
  assert.equal(await auth.getCurrentUser(), null);
  assert.equal(entries.size, 0);
  await assert.rejects(
    auth.register({ username: "mock_new_user", password: "DemoPass123!" }),
    { code: "USERNAME_EXISTS", status: 409 },
  );
  await assert.rejects(
    auth.login({ username: "demo_user", password: "WrongPass123!" }),
    { code: "INVALID_CREDENTIALS" },
  );
  assert.equal(await auth.getCurrentUser(), null);

  const user = await auth.login({
    username: "demo_user",
    password: "DemoPass123!",
  });
  assert.deepEqual(await auth.getCurrentUser(), user);
  assert.deepEqual([...entries.values()].map(JSON.parse), [user]);

  // 모듈이 다시 로드되어도 저장 데이터에서 복원되는지 확인합니다.
  server.moduleGraph.invalidateAll();
  auth = await server.ssrLoadModule("/src/api/auth.js");
  assert.deepEqual(await auth.getCurrentUser(), user);
  const { default: chatLoader } = await server.ssrLoadModule(
    "/src/loaders/chatLoader.js",
  );
  assert.deepEqual(await chatLoader(), user);

  await auth.logout();
  assert.equal(entries.size, 0);
  assert.equal(await auth.getCurrentUser(), null);
  const redirect = await chatLoader();
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get("Location"), "/login");
  assert.equal(fetchMock.mock.callCount(), 0);
});
