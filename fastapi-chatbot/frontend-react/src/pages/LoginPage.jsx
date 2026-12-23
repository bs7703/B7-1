import { Link, useLocation, useNavigate } from "react-router";
import { isMockAuth } from "../api/auth.js";
import LoginForm from "../components/LoginForm.jsx";
import useLoginForm from "../hooks/useLoginForm.js";

export default function LoginPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const registrationComplete = state?.registrationComplete === true;
  const initialUsername =
    registrationComplete && typeof state.registeredUsername === "string"
      ? state.registeredUsername
      : "";

  function handleLoginSuccess() {
    navigate("/chat", {
      replace: true,
    });
  }

  const {
    values,
    errors,
    requestError,
    isSubmitting,
    handleChange,
    handleSubmit,
  } = useLoginForm({ onSuccess: handleLoginSuccess, initialUsername });

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100 [color-scheme:dark]">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-black/30 sm:p-8"
      >
        <h1 id="login-title" className="text-3xl font-bold text-slate-50">
          로그인
        </h1>

        <p className="mt-2 text-slate-400">
          로그인하고 AI와 대화를 시작하세요.
        </p>

        {registrationComplete && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-200"
          >
            {isMockAuth
              ? "모의 회원가입이 완료되었습니다. 실제 계정은 생성되지 않았으며, 방금 가입한 아이디로는 로그인할 수 없습니다."
              : "회원가입이 완료되었습니다. 로그인해 주세요."}
          </p>
        )}

        {state?.sessionExpired && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200"
          >
            로그인 상태를 확인할 수 없습니다. 다시 로그인해 주세요.
          </p>
        )}

        {isMockAuth && (
          <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200">
            데모 모드입니다. 실제 계정 대신 demo_user / DemoPass123!로 화면
            동작을 확인하세요. 로그인 정보는 이 탭에서 유지되며 실제 서버 세션은
            생성되지 않습니다.
          </p>
        )}

        <LoginForm
          values={values}
          errors={errors}
          requestError={requestError}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />

        <Link
          to="/register"
          className="mt-6 inline-block rounded-sm font-medium text-blue-400 hover:text-blue-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          회원가입으로 이동
        </Link>
      </section>
    </main>
  );
}
