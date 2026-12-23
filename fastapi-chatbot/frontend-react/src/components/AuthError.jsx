import { Link, useRevalidator, useRouteError } from "react-router";

export default function AuthError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const isRetrying = revalidator.state === "loading";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100 [color-scheme:dark]">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold">로그인 상태를 확인할 수 없습니다</h1>
        <p role="alert" className="mt-4 text-sm text-rose-300">
          {error?.message || "잠시 후 다시 시도해 주세요."}
        </p>
        <button
          type="button"
          disabled={isRetrying}
          onClick={() => revalidator.revalidate()}
          className="mt-6 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:opacity-60"
        >
          {isRetrying ? "확인 중…" : "다시 확인"}
        </button>
        <Link
          to="/login"
          replace
          className="ml-4 text-blue-400 hover:underline"
        >
          로그인으로 이동
        </Link>
      </section>
    </main>
  );
}
