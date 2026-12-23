import { hasExactKeys, isUtcDateTime } from "./responseValidation.js";

export function isRegisteredUser(user) {
  return (
    hasExactKeys(user, ["user_id", "username", "created_at"]) &&
    Number.isInteger(user.user_id) &&
    user.user_id >= 1 &&
    typeof user.username === "string" &&
    /^[a-zA-Z0-9_]{3,30}$/.test(user.username) &&
    isUtcDateTime(user.created_at)
  );
}

export function isRegisterSuccess(payload) {
  return (
    hasExactKeys(payload, ["success", "data", "error"]) &&
    payload.success === true &&
    payload.error === null &&
    isRegisteredUser(payload.data)
  );
}
