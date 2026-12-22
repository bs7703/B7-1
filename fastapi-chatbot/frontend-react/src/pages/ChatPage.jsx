import { useEffect, useRef } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { isMockAuth } from "../api/auth.js";
import ChatInput from "../components/ChatInput.jsx";
import MessageList from "../components/MessageList.jsx";
import useChat from "../hooks/useChat.js";
import useLogout from "../hooks/useLogout.js";

// 화면 구성을 확인하기 위한 예시 대화입니다.
const sampleMessages = [
  {
    id: "sample-1",
    role: "assistant",
    content: "안녕하세요! 무엇이 궁금하신가요? 함께 이야기해 봐요.",
  },
  {
    id: "sample-2",
    role: "user",
    content: "React로 채팅 화면을 만들고 있어요. 어떻게 구성하면 좋을까요?",
  },
  {
    id: "sample-3",
    role: "assistant",
    content:
      "상단에는 제목을, 가운데에는 메시지 목록을, 하단에는 입력창을 배치해 보세요.\n\n사용자와 AI의 메시지를 좌우로 나누면 대화 흐름을 쉽게 읽을 수 있어요.",
  },
  {
    id: "sample-4",
    role: "user",
    content: "좋아요! 우선 화면부터 완성해 볼게요.",
  },
];

export default function ChatPage() {

  const user = useLoaderData();
  const navigate = useNavigate();
  const { handleLogout, isLoggingOut, logoutError } = useLogout({
    onSuccess: () => navigate("/login", { replace: true, state: null }),
  });

  const { messages, draft, setDraft, sendMessage, isReplying } =
    useChat(sampleMessages);
    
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
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-blue-400 transition hover:border-blue-400 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-wait disabled:opacity-60"
            >
              {isLoggingOut ? "로그아웃 중…" : "로그아웃"}
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-400">{user.username}님과의 대화</p>
          {isMockAuth && (
            <p
              role="status"
              className="mt-4 break-words rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-200"
            >
              {user.username}님의 모의 로그인에 성공했습니다. 실제 인증
              세션은 생성되지 않았습니다.
            </p>
          )}
          {logoutError && (
            <p role="alert" className="mt-3 text-sm text-rose-300">{logoutError}</p>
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
            메시지를 보내면 약 1.2초 후 모의 답변이 표시됩니다. 대화는
            새로고침하면 초기화됩니다.
          </p>
          <MessageList messages={messages} />
          <p
            role="status"
            className={isReplying ? "mt-6 text-sm text-slate-400" : "sr-only"}
          >
            {isReplying ? "AI가 답변을 작성하고 있습니다…" : ""}
          </p>
        </section>

        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={sendMessage}
          isReplying={isReplying}
        />
      </section>
    </main>
  );
}
