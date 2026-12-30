export default function LoginForm({
  values,
  errors,
  requestError,
  isSubmitting,
  onChange,
  onSubmit,
}) {
  function inputClassName(hasError) {
    return `mt-2 block w-full rounded-xl border bg-slate-950 px-4 py-3 text-base text-slate-100 outline-none transition placeholder:text-slate-500 focus:ring-2 ${
      hasError
        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
        : "border-slate-700 focus:border-blue-400 focus:ring-blue-400/20"
    }`;
  }

  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={onSubmit}
      noValidate
      aria-busy={isSubmitting}
    >
      <div>
        <label
          htmlFor="username"
          className="block text-sm font-semibold text-slate-200"
        >
          아이디
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={isSubmitting}
          value={values.username}
          onChange={onChange}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={
            errors.username ? "username-hint username-error" : "username-hint"
          }
          className={inputClassName(Boolean(errors.username))}
          placeholder="아이디를 입력해 주세요"
        />
        <p id="username-hint" className="mt-2 text-xs text-slate-400">
          영문, 숫자, 밑줄(_) 3~30자 · 대소문자 구분
        </p>
        {errors.username && (
          <p
            id="username-error"
            role="alert"
            className="mt-2 text-sm text-rose-400"
          >
            {errors.username}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-slate-200"
        >
          비밀번호
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isSubmitting}
          value={values.password}
          onChange={onChange}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "password-hint password-error" : "password-hint"
          }
          className={inputClassName(Boolean(errors.password))}
          placeholder="비밀번호를 입력해 주세요"
        />
        <p id="password-hint" className="mt-2 text-xs text-slate-400">
          8~128자
        </p>
        {errors.password && (
          <p
            id="password-error"
            role="alert"
            className="mt-2 text-sm text-rose-400"
          >
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full cursor-pointer rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "로그인 중…" : "로그인"}
      </button>

      <p role="status" className="text-sm text-slate-400">
        {isSubmitting ? "로그인 요청을 처리하고 있습니다." : ""}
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
