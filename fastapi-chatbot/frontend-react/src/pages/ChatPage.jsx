import { useEffect, useRef } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { isMockAuth } from "../api/auth.js";
import ChatInput from "../components/ChatInput.jsx";
import MessageList from "../components/MessageList.jsx";
import useChat from "../hooks/useChat.js";
import useLogout from "../hooks/useLogout.js";
import { isMockChat } from "../api/chat.js";

export default function ChatPage() {
  const user = useLoaderData();
  const navigate = useNavigate();
  const { handleLogout, isLoggingOut, logoutError } = useLogout({
    onSuccess: () => navigate("/login", { replace: true, state: null }),
  });

  const {
    messages,
    draft,
    setDraft,
    sendMessage,
    isReplying,
    validationError,
    requestError,
    failedRequest,
    retryMessage,
    cancelReply,
  } = useChat({
    onUnauthorized: () =>
      navigate("/login", { replace: true, state: { sessionExpired: true } }),
  });

  const messageAreaRef = useRef(null);

  useEffect(() => {
    const messageArea = messageAreaRef.current;
    messageArea.scrollTop = messageArea.scrollHeight;
  }, [messages, isReplying]);

  return (
    <main className="flex h-dvh flex-col bg-slate-950 p-3 text-slate-100 [color-scheme:dark] sm:p-6">
      <section
        aria-labelledby="chat-title"
        className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/30"
      >
        <header className="shrink-0 border-b border-slate-800 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1
                id="chat-title"
                className="text-2xl font-bold text-slate-50 sm:text-3xl"
              >
                AI 채팅
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                궁금한 것을 묻고 대화를 이어가세요.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                cancelReply();
                void handleLogout();
              }}
              disabled={isLoggingOut}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-blue-400 transition hover:border-blue-400 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-wait disabled:opacity-60"
            >
              {isLoggingOut ? "로그아웃 중…" : "로그아웃"}
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            {user.username}님과의 대화
          </p>
          {isMockAuth && (
            <p
              role="status"
              className="mt-4 break-words rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200"
            >
              {user.username}님의 모의 로그인에 성공했습니다. 실제 인증 세션은
              생성되지 않았습니다.
            </p>
          )}
          {logoutError && (
            <p role="alert" className="mt-3 text-sm text-rose-300">
              {logoutError}
            </p>
          )}
        </header>

        <section
          ref={messageAreaRef}
          aria-label="대화 내용"
          tabIndex={0}
          // sr-only 안내 요소의 절대 위치 기준을 이 스크롤 영역 안에 둡니다.
          className="relative min-h-0 flex-1 overflow-y-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400 sm:p-6"
        >
          <p className="mb-6 text-center text-xs text-slate-400">
            {isMockChat
              ? "모의 채팅입니다. 약 1.2초 후 정해진 답변이 표시되며 실제 AI와 연결되지 않습니다."
              : "최근 성공 대화는 서버에서 문맥으로 이어집니다. 화면의 메시지는 새로고침하면 초기화됩니다."}
          </p>
          <MessageList messages={messages} />
          <p
            role="status"
            className={isReplying ? "mt-6 text-sm text-slate-400" : "sr-only"}
          >
            {isReplying ? "AI가 답변을 작성하고 있습니다…" : ""}
          </p>
          {isReplying && (
            <button
              type="button"
              onClick={cancelReply}
              className="mt-3 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              요청 취소
            </button>
          )}
          {requestError && (
            <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
              <p role="alert">{requestError.message}</p>
              {requestError.uncertain && (
                <p className="mt-2">
                  서버에서는 이미 처리되었을 수 있습니다. 다시 전송하면 중복
                  저장될 수 있습니다.
                </p>
              )}
              {failedRequest && (
                <button
                  type="button"
                  onClick={retryMessage}
                  disabled={isReplying || isLoggingOut}
                  className="mt-3 rounded-lg border border-rose-300/40 px-3 py-2 focus-visible:outline-2 focus-visible:outline-rose-300 disabled:opacity-60"
                >
                  같은 질문 다시 전송
                </button>
              )}
            </div>
          )}
        </section>

        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={sendMessage}
          isReplying={isReplying}
          validationError={validationError}
          disabled={isLoggingOut}
        />
      </section>
    </main>
  );
}
