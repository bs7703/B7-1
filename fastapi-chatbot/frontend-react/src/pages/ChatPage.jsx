import { Link, useLocation } from "react-router";
import { isMockAuth } from "../api/auth.js";

export default function ChatPage() {
  const { state } = useLocation();
  const demoUser = isMockAuth ? state?.demoUser : null;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-3xl font-bold">AI 채팅</h1>
        {demoUser && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-amber-400/10 p-3 text-amber-200"
          >
            {demoUser.username}님의 모의 로그인에 성공했습니다. 실제 인증 세션은
            생성되지 않았습니다.
          </p>
        )}
        <p className="mt-4 text-slate-400">채팅 화면을 구현할 공간입니다.</p>
        <Link
          to="/login"
          replace
          state={null}
          className="mt-6 inline-block text-blue-400 hover:underline"
        >
          로그인 화면으로 돌아가기
        </Link>
      </section>
    </main>
  );
}
