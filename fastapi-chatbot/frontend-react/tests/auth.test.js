import assert from "node:assert/strict";
import { test } from "node:test";
import { request } from "../src/api/client.js";
import { mockLogin, mockRegister } from "../src/api/mockAuth.js";

test("mock registration returns public data and rejects duplicate usernames", async () => {
  const user = await mockRegister({ username: "new_register_user", password: "DemoPass123!" });
  assert.equal(user.username, "new_register_user");
  assert.ok(Number.isInteger(user.user_id) && user.user_id > 0);
  assert.ok(Number.isFinite(Date.parse(user.created_at)));
  assert.equal("password" in user, false);
  await assert.rejects(mockRegister({ username: "new_register_user" }), { code: "USERNAME_EXISTS", status: 409 });
  await assert.rejects(mockRegister({ username: "demo_user" }), { code: "USERNAME_EXISTS", status: 409 });
});

test("JSON login request sends cookie credentials and returns public user data", async (t) => {
  t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/api/auth/login");
    assert.equal(options.credentials, "same-origin");
    assert.deepEqual(JSON.parse(options.body), { username: "demo_user", password: "DemoPass123!" });
    return Response.json({ success: true, data: { user_id: 1, username: "demo_user" }, error: null });
  });
  assert.deepEqual(await request("/api/auth/login", {
    method: "POST", body: { username: "demo_user", password: "DemoPass123!" },
  }), { user_id: 1, username: "demo_user" });
});

test("contract errors preserve HTTP status and error code", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({
    success: false, data: null, error: { code: "INVALID_CREDENTIALS", message: "로그인 정보 불일치" },
  }, { status: 401 }));
  await assert.rejects(request("/api/auth/login"), { code: "INVALID_CREDENTIALS", status: 401 });
});

test("non-JSON errors have a readable fallback", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("Bad Gateway", { status: 502 }));
  await assert.rejects(request("/api/auth/login"), { code: "INVALID_RESPONSE", status: 502 });
});

test("network failure is distinct from invalid credentials", async (t) => {
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("offline"); });
  await assert.rejects(request("/api/auth/login"), { code: "NETWORK_ERROR" });
});

test("a stalled request is aborted and reported as a client timeout", async (t) => {
  t.mock.method(globalThis, "fetch", (path, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
  }));
  await assert.rejects(request("/api/auth/login", { timeoutMs: 10 }), { code: "REQUEST_TIMEOUT" });
});

test("demo account succeeds, wrong password and simulated failures reject", async () => {
  assert.deepEqual(await mockLogin({ username: "demo_user", password: "DemoPass123!" }), {
    user_id: 1, username: "demo_user",
  });
  await assert.rejects(mockLogin({ username: "demo_user", password: "WrongPass123!" }), { code: "INVALID_CREDENTIALS" });
  await assert.rejects(mockLogin({ username: "server_error", password: "DemoPass123!" }), { code: "DB_ERROR" });
  await assert.rejects(mockLogin({ username: "network_error", password: "DemoPass123!" }), { code: "NETWORK_ERROR" });
  await assert.rejects(mockLogin({ username: "timeout_user", password: "DemoPass123!" }), { code: "REQUEST_TIMEOUT" });
});
