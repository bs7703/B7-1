function inputClassName(hasError) {
  return `mt-2 block w-full rounded-xl border bg-slate-950 px-4 py-3 text-base text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2 ${
    hasError
      ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
      : "border-slate-700 focus:border-blue-400 focus:ring-blue-400/20"
  }`;
}

export default function RegisterForm({
  values,
  errors,
  requestError,
  isSubmitting,
  isPasswordMatch,
  isMock,
  onChange,
  onConfirmBlur,
  onSubmit,
}) {
  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={onSubmit}
      aria-busy={isSubmitting}
      noValidate
    >
      <div>
        <label
          htmlFor="register-username"
          className="block text-sm font-semibold text-slate-200"
        >
          아이디
        </label>
        <input
          id="register-username"
          name="username"
          disabled={isSubmitting}
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={values.username}
          onChange={onChange}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={
            errors.username
              ? "register-username-hint register-username-error"
              : "register-username-hint"
          }
          className={inputClassName(Boolean(errors.username))}
          placeholder="사용할 아이디를 입력해 주세요"
        />
        <p id="register-username-hint" className="mt-2 text-xs text-slate-400">
          영문, 숫자, 밑줄(_) 3~30자 · 대소문자 구분
        </p>
        {errors.username && (
          <p
            id="register-username-error"
            role="alert"
            className="mt-2 text-sm text-rose-400"
          >
            {errors.username}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="block text-sm font-semibold text-slate-200"
        >
          비밀번호
        </label>
        <input
          id="register-password"
          name="password"
          disabled={isSubmitting}
          type="password"
          autoComplete="new-password"
          required
          value={values.password}
          onChange={onChange}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password
              ? "register-password-hint register-password-error"
              : "register-password-hint"
          }
          className={inputClassName(Boolean(errors.password))}
          placeholder="비밀번호를 입력해 주세요"
        />
        <p id="register-password-hint" className="mt-2 text-xs text-slate-400">
          8~128자
        </p>
        {errors.password && (
          <p
            id="register-password-error"
            role="alert"
            className="mt-2 text-sm text-rose-400"
          >
            {errors.password}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-password-confirm"
          className="block text-sm font-semibold text-slate-200"
        >
          비밀번호 확인
        </label>
        <input
          id="register-password-confirm"
          name="passwordConfirm"
          disabled={isSubmitting}
          type="password"
          autoComplete="new-password"
          required
          value={values.passwordConfirm}
          onChange={onChange}
          onBlur={onConfirmBlur}
          aria-invalid={Boolean(errors.passwordConfirm)}
          aria-describedby={
            errors.passwordConfirm
              ? "register-password-confirm-hint register-password-confirm-error"
              : isPasswordMatch
                ? "register-password-confirm-hint register-password-confirm-match"
                : "register-password-confirm-hint"
          }
          className={inputClassName(Boolean(errors.passwordConfirm))}
          placeholder="비밀번호를 다시 입력해 주세요"
        />
        <p
          id="register-password-confirm-hint"
          className="mt-2 text-xs text-slate-400"
        >
          위에서 입력한 비밀번호를 한 번 더 입력해 주세요.
        </p>
        {errors.passwordConfirm && (
          <p
            id="register-password-confirm-error"
            role="alert"
            className="mt-2 text-sm text-rose-400"
          >
            {errors.passwordConfirm}
          </p>
        )}
        <p
          id="register-password-confirm-match"
          role="status"
          className="mt-2 text-sm text-emerald-400"
        >
          {isPasswordMatch ? "비밀번호가 일치합니다." : ""}
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        aria-describedby="register-form-hint"
        className="w-full cursor-pointer rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "가입 처리 중…" : "회원가입"}
      </button>
      <p id="register-form-hint" className="text-sm leading-6 text-slate-400">
        {isMock
          ? "모의 가입입니다. 실제 계정과 로그인 세션은 생성되지 않습니다."
          : "회원가입을 완료한 뒤 로그인해 주세요."}
      </p>
      <p role="status" className="text-sm text-blue-300">
        {isSubmitting ? "회원가입 요청을 처리하고 있습니다." : ""}
      </p>
      {requestError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300"
        >
          {requestError}
        </p>
      )}
    </form>
  );
}
