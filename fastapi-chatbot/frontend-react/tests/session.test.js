import assert from "node:assert/strict";
import { test } from "node:test";
import { createMemoryRouter } from "react-router";
import { getCurrentUser, login, logout } from "../src/api/auth.js";
import {
  MOCK_SESSION_KEY,
  clearMockSession,
  readMockSession,
  saveMockSession,
} from "../src/api/mockSession.js";
import chatLoader from "../src/loaders/chatLoader.js";

function memoryStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: (key) => entries.delete(key),
  };
}

const user = { user_id: 1, username: "demo_user" };

function success(data) {
  return Response.json({ success: true, data, error: null });
}

function failure(status, code) {
  return Response.json({
    success: false, data: null, error: { code, message: "테스트 오류" },
  }, { status });
}

test("demo login state can be restored and cleared without storing credentials", () => {
  const storage = memoryStorage();
  assert.equal(readMockSession(storage), null);
  saveMockSession({ ...user, password: "must-not-be-saved", token: "must-not-be-saved" }, storage);
  assert.deepEqual(JSON.parse(storage.getItem(MOCK_SESSION_KEY)), user);
  assert.deepEqual(readMockSession(storage), user);
  clearMockSession(storage);
  assert.equal(readMockSession(storage), null);
});

test("malformed and unsupported demo state is removed", () => {
  const storage = memoryStorage();
  for (const value of ["broken-json", "null", "{}", JSON.stringify({ user_id: 99, username: "admin" })]) {
    storage.setItem(MOCK_SESSION_KEY, value);
    assert.equal(readMockSession(storage), null);
    assert.equal(storage.getItem(MOCK_SESSION_KEY), null);
  }
  assert.throws(() => saveMockSession({ user_id: 99, username: "admin" }, storage), { code: "INVALID_RESPONSE" });
});

test("real login and session restoration use server requests with cookies", async (t) => {
  t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(options.credentials, "same-origin");
    if (path === "/api/auth/login") {
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), { username: user.username, password: "DemoPass123!" });
    } else {
      assert.equal(path, "/api/auth/me");
      assert.equal(options.cache, "no-store");
      assert.equal(options.body, undefined);
    }
    return success(user);
  });
  assert.deepEqual(await login({ username: user.username, password: "DemoPass123!" }), user);
  assert.deepEqual(await getCurrentUser(), user);
});

test("only HTTP 401 is considered unauthenticated", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => failure(401, "UNAUTHORIZED"));
  assert.equal(await getCurrentUser(), null);
  fetchMock.mock.mockImplementation(async () => failure(500, "DB_ERROR"));
  await assert.rejects(getCurrentUser(), { code: "DB_ERROR", status: 500 });
  fetchMock.mock.mockImplementation(async () => { throw new TypeError("offline"); });
  await assert.rejects(getCurrentUser(), { code: "NETWORK_ERROR" });
  fetchMock.mock.mockImplementation(async () => success({ user_id: 0, username: "" }));
  await assert.rejects(getCurrentUser(), { code: "INVALID_RESPONSE" });
});

test("real logout calls the server and treats an expired session as logged out", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/api/auth/logout");
    assert.equal(options.method, "POST");
    assert.equal(options.credentials, "same-origin");
    assert.equal(options.body, undefined);
    return success(null);
  });
  await logout();
  fetchMock.mock.mockImplementation(async () => failure(401, "UNAUTHORIZED"));
  await logout();
  fetchMock.mock.mockImplementation(async () => failure(500, "DB_ERROR"));
  await assert.rejects(logout(), { code: "DB_ERROR", status: 500 });
});

function protectedRouter(t) {
  const router = createMemoryRouter([
    { path: "/login", Component: () => null },
    { id: "chat", path: "/chat", loader: chatLoader, Component: () => null },
  ], { initialEntries: ["/login"] });
  t.after(() => router.dispose());
  return router;
}

test("direct chat navigation redirects unauthenticated users without chat data", async (t) => {
  t.mock.method(globalThis, "fetch", async () => failure(401, "UNAUTHORIZED"));
  const router = protectedRouter(t);
  await router.navigate("/chat");
  assert.equal(router.state.location.pathname, "/login");
  assert.equal(router.state.loaderData.chat, undefined);
});

test("chat navigation uses server-verified user data", async (t) => {
  t.mock.method(globalThis, "fetch", async () => success(user));
  const router = protectedRouter(t);
  await router.navigate("/chat", { state: { demoUser: { user_id: 99, username: "forged" } } });
  assert.equal(router.state.location.pathname, "/chat");
  assert.deepEqual(router.state.loaderData.chat, user);
});

test("server check failure blocks chat and can be retried", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => failure(500, "DB_ERROR"));
  const router = protectedRouter(t);
  await router.navigate("/chat");
  assert.equal(router.state.location.pathname, "/chat");
  assert.equal(router.state.errors.chat.code, "DB_ERROR");
  assert.equal(router.state.loaderData.chat, undefined);
  fetchMock.mock.mockImplementation(async () => success(user));
  await router.revalidate();
  assert.equal(router.state.errors, null);
  assert.deepEqual(router.state.loaderData.chat, user);
});

test("chat is protected again after logout, including browser back", async (t) => {
  let authenticated = true;
  t.mock.method(globalThis, "fetch", async (path) => {
    if (path === "/api/auth/logout") {
      authenticated = false;
      return success(null);
    }
    return authenticated ? success(user) : failure(401, "UNAUTHORIZED");
  });
  const router = protectedRouter(t);
  await router.navigate("/chat");
  await logout();
  await router.navigate("/login");
  // 이전 /chat 방문 기록으로 돌아가도 loader가 다시 세션을 검사합니다.
  await new Promise((resolve) => {
    let navigatingBack = false;
    const unsubscribe = router.subscribe((state) => {
      if (navigatingBack && state.navigation.state === "idle" && state.location.pathname === "/login") {
        unsubscribe();
        resolve();
      }
    });
    navigatingBack = true;
    router.navigate(-1);
  });
  assert.equal(router.state.location.pathname, "/login");
  assert.equal(router.state.loaderData.chat, undefined);
});
