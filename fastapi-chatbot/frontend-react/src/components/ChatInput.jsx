import { useRef } from "react";
import { QUESTION_MAX_LENGTH } from "../api/chatValidation.js";

export default function ChatInput({
  value,
  onChange,
  onSend,
  isReplying,
  validationError,
  disabled = false,
}) {
  const inputRef = useRef(null);
  const length = Array.from(value.trim()).length;
  const inputError =
    validationError ||
    (length > QUESTION_MAX_LENGTH
      ? "질문은 앞뒤 공백을 제외하고 2000자까지 입력할 수 있습니다."
      : "");

  function handleSubmit(event) {
    event.preventDefault();
    if (isReplying || disabled) return;

    onSend();
    inputRef.current.focus();
  }

  function handleKeyDown(event) {
    // 한글 입력을 확정하는 Enter는 메시지 전송으로 처리하지 않습니다.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form.requestSubmit();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isReplying}
      className="shrink-0 border-t border-slate-800 bg-slate-900 p-4 sm:p-6"
    >
      <label
        htmlFor="chat-message"
        className="mb-2 block text-sm font-semibold text-slate-200"
      >
        메시지
      </label>
      <div className="flex items-end gap-3">
        <textarea
          ref={inputRef}
          id="chat-message"
          name="message"
          value={value}
          readOnly={isReplying || disabled}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          aria-invalid={Boolean(inputError)}
          aria-describedby={
            inputError ? "chat-input-hint chat-input-error" : "chat-input-hint"
          }
          placeholder={
            isReplying
              ? "AI가 답변을 작성하고 있어요…"
              : "메시지를 입력해 주세요"
          }
          className="block min-w-0 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
        />
        <button
          type="submit"
          disabled={
            disabled || isReplying || !length || length > QUESTION_MAX_LENGTH
          }
          aria-describedby="chat-input-hint"
          className="shrink-0 cursor-pointer rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-60 sm:px-6"
        >
          {isReplying ? "응답 중…" : "전송"}
        </button>
      </div>
      <p id="chat-input-hint" className="mt-2 text-xs leading-5 text-slate-400">
        Enter로 전송 · Shift+Enter로 줄바꿈 · {length}/{QUESTION_MAX_LENGTH}자
        (앞뒤 공백 제외)
      </p>
      {inputError && (
        <p
          id="chat-input-error"
          role="alert"
          className="mt-2 text-sm text-rose-400"
        >
          {inputError}
        </p>
      )}
    </form>
  );
}
