import assert from "node:assert/strict";
import { test } from "node:test";
import { register } from "../src/api/auth.js";
import { isRegisteredUser } from "../src/api/registerResponse.js";

const user = {
  user_id: 7,
  username: "New_User",
  created_at: "2026-12-13T06:00:00Z",
};
const success = (data = user) => ({ success: true, data, error: null });

test("real registration sends only credentials, preserves input, and accepts HTTP 201", async (t) => {
  t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(path, "/api/auth/register");
    assert.equal(options.method, "POST");
    assert.equal(options.credentials, "same-origin");
    assert.equal(options.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(options.body), {
      username: "New_User",
      password: "  DemoPass123!  ",
    });
    assert.equal("expectedStatus" in options, false);
    assert.equal("validateResponse" in options, false);
    return Response.json(success(), { status: 201 });
  });
  assert.deepEqual(
    await register({
      username: "New_User",
      password: "  DemoPass123!  ",
      passwordConfirm: "ignored",
      user_id: 999,
    }),
    user,
  );
});

test("successful HTTP responses other than 201 are rejected", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(success(), { status: 200 }),
  );
  await assert.rejects(
    register({ username: "New_User", password: "DemoPass123!" }),
    { code: "INVALID_RESPONSE", status: 200 },
  );
});

test("registration requires exact response keys and schema-compatible public user data", async (t) => {
  let payload;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(payload, { status: 201 }),
  );
  const invalidUsers = [
    null,
    [],
    {},
    { ...user, user_id: 0 },
    { ...user, user_id: 1.5 },
    { ...user, username: "ab" },
    { ...user, username: "a".repeat(31) },
    { ...user, username: "한글아이디" },
    { ...user, created_at: "2026-12-13T15:00:00+09:00" },
    { ...user, created_at: "2026-02-30T06:00:00Z" },
    { ...user, created_at: "2026-12-13T24:00:00Z" },
    { ...user, created_at: "not-a-dateZ" },
    { ...user, password: "must-not-be-returned" },
    { user_id: user.user_id, username: user.username },
  ];
  for (const invalidUser of invalidUsers) {
    payload = success(invalidUser);
    await assert.rejects(
      register({ username: "New_User", password: "DemoPass123!" }),
      { code: "INVALID_RESPONSE" },
    );
  }
  for (const invalidPayload of [
    { success: true, data: user },
    { ...success(), error: {} },
    { ...success(), extra: true },
  ]) {
    payload = invalidPayload;
    await assert.rejects(
      register({ username: "New_User", password: "DemoPass123!" }),
      { code: "INVALID_RESPONSE" },
    );
  }
});

test("UTC timestamps support fractional seconds and validate leap years", () => {
  assert.equal(
    isRegisteredUser({ ...user, created_at: "2024-02-29T23:59:59.123456Z" }),
    true,
  );
  assert.equal(
    isRegisteredUser({ ...user, created_at: "2025-02-29T23:59:59Z" }),
    false,
  );
});

test("documented backend errors preserve their code, message and HTTP status", async (t) => {
  let status;
  let code;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        success: false,
        data: null,
        error: { code, message: "서버 안내 메시지" },
      },
      { status },
    ),
  );
  for ([status, code] of [
    [400, "BAD_REQUEST"],
    [403, "FORBIDDEN"],
    [409, "USERNAME_EXISTS"],
    [422, "VALIDATION_ERROR"],
    [500, "DB_ERROR"],
    [500, "INTERNAL_ERROR"],
  ]) {
    await assert.rejects(
      register({ username: "New_User", password: "DemoPass123!" }),
      {
        code,
        status,
        message: "서버 안내 메시지",
      },
    );
  }
});

test("registration network failure is reported without falling back to mock success", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("offline");
  });
  await assert.rejects(
    register({ username: "New_User", password: "DemoPass123!" }),
    { code: "NETWORK_ERROR" },
  );
});
