export default function MessageList({ messages }) {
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
            </div>
          </li>
        );
      })}
    </ol>
  );
}
