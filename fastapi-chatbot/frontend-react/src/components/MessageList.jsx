export default function MessageList({ messages }) {
  if (!messages.length) {
    return (
      <p className="py-12 text-center text-sm text-slate-400">
        궁금한 내용을 입력해 대화를 시작해 보세요.
      </p>
    );
  }
  return (
    <ol className="space-y-6">
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <li
            key={message.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div className="min-w-0 max-w-[90%] sm:max-w-[80%]">
              <p
                className={`mb-2 text-xs font-semibold text-slate-400 ${isUser ? "text-right" : "text-left"}`}
              >
                {isUser ? "나" : "AI"}
              </p>
              <p
                className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 [overflow-wrap:anywhere] sm:text-base ${
                  isUser
                    ? "rounded-tr-sm bg-blue-600 text-white"
                    : "rounded-tl-sm border border-slate-700 bg-slate-800 text-slate-100"
                }`}
              >
                {message.content}
              </p>
              {isUser && message.status && message.status !== "sent" && (
                <p className="mt-2 text-right text-xs text-slate-400">
                  {message.status === "pending"
                    ? "답변 대기 중"
                    : message.status === "cancelled"
                      ? "요청 취소됨"
                      : "응답 실패"}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
