import { Link, useNavigate } from "react-router";
import RegisterForm from "../components/RegisterForm.jsx";
import useRegisterForm from "../hooks/useRegisterForm.js";
import { isMockAuth } from "../api/auth.js";

export default function RegisterPage() {
  const navigate = useNavigate();

  function handleRegisterSuccess(user) {
    navigate("/login", {
      replace: true,
      state: { registrationComplete: true, registeredUsername: user.username },
    });
  }

  const {
    values,
    errors,
    requestError,
    isSubmitting,
    isPasswordMatch,
    handleChange,
    handleConfirmBlur,
    handleSubmit,
  } = useRegisterForm({ onSuccess: handleRegisterSuccess });

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100 [color-scheme:dark]">
      <section
        aria-labelledby="register-title"
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-black/30 sm:p-8"
      >
        <h1 id="register-title" className="text-3xl font-bold text-slate-50">
          회원가입
        </h1>
        <p className="mt-2 text-slate-400">
          계정을 만들고 AI와 대화를 시작하세요.
        </p>

        <RegisterForm
          values={values}
          errors={errors}
          requestError={requestError}
          isSubmitting={isSubmitting}
          isPasswordMatch={isPasswordMatch}
          isMock={isMockAuth}
          onChange={handleChange}
          onConfirmBlur={handleConfirmBlur}
          onSubmit={handleSubmit}
        />

        <p className="mt-6 text-sm text-slate-400">이미 계정이 있으신가요?</p>
        <Link
          to="/login"
          className="mt-2 inline-block rounded-sm font-medium text-blue-400 hover:text-blue-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          로그인으로 이동
        </Link>
      </section>
    </main>
  );
}
