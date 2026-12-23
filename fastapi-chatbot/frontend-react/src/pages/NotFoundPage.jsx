import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100 [color-scheme:dark]">
      <section
        aria-labelledby="not-found-title"
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl shadow-black/30 sm:p-8"
      >
        <p className="text-7xl font-bold tracking-tight text-blue-400">404</p>
        <h1
          id="not-found-title"
          className="mt-6 text-2xl font-bold text-slate-50"
        >
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          입력한 주소가 올바른지 확인해 주세요.
          <br />
          아래 버튼으로 이동해 서비스를 계속 이용할 수 있습니다.
        </p>

        <nav
          aria-label="다른 페이지로 이동"
          className="mt-8 flex flex-col gap-3"
        >
          <Link
            to="/login"
            replace
            className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            로그인 화면으로 이동
          </Link>
          <Link
            to="/chat"
            replace
            className="rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 transition hover:border-blue-400 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            채팅으로 이동
          </Link>
        </nav>
        <p className="mt-4 text-xs leading-5 text-slate-500">
          채팅은 로그인 후 이용할 수 있습니다.
        </p>
      </section>
    </main>
  );
}
