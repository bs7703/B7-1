import { redirect } from "react-router";
import { getCurrentUser } from "../api/auth.js";

// ChatPage를 표시하기 전에 로그인 상태를 확인합니다.
export default async function chatLoader() {
  const user = await getCurrentUser();
  if (!user) return redirect("/login");
  return user;
}
