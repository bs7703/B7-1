import { useEffect, useRef, useState } from "react";

export default function useChat(initialMessages = []) {

  const [messages, setMessages] = useState(initialMessages);

  const [draft, setDraft] = useState("");
  
  const [isReplying, setIsReplying] = useState(false);

  const replyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      // 화면을 떠나면 대기 중인 모의 응답도 취소합니다.
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    };
  }, []);

  
  function sendMessage() {
    const content = draft.trim();
    if (!content || replyTimerRef.current !== null) return;

    const message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };

    setMessages((current) => [...current, message]);
    setDraft("");
    setIsReplying(true);

    replyTimerRef.current = setTimeout(() => {
      const reply = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "메시지를 잘 받았어요! 지금은 채팅 흐름을 확인하기 위한 모의 응답입니다.\n\n실제 AI 답변은 백엔드 연결 후 제공할 예정이에요.",
      };

      setMessages((current) => [...current, reply]);
      replyTimerRef.current = null;
      setIsReplying(false);
    }, 1200);
  }

  return { messages, draft, setDraft, sendMessage, isReplying };
}
