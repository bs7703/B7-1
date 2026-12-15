import { Link } from 'react-router'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          로그인
        </h1>

        <p className="mt-2 text-slate-600">
          로그인하고 AI와 대화를 시작하세요.
        </p>

        <Link
          to="/register"
          className="mt-6 inline-block font-medium text-blue-600 hover:underline"
        >
          회원가입으로 이동
        </Link>
      </section>
    </main>
  )
}