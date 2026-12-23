import { useEffect, useRef, useState } from "react";
import { sendQuestion } from "../api/chat.js";
import { normalizeQuestion } from "../api/chatValidation.js";

export default function useChat({ onUnauthorized } = {}) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraftValue] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [requestError, setRequestError] = useState(null);
  const [failedRequest, setFailedRequest] = useState(null);
  const requestRef = useRef(null);

  useEffect(() => {
    return () => {
      const controller = requestRef.current;
      requestRef.current = null;
      controller?.abort();
    };
  }, []);

  function setDraft(value) {
    setDraftValue(value);
    setValidationError("");
  }

  async function submitQuestion(question, messageId) {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const id = messageId ?? crypto.randomUUID();
    setIsReplying(true);
    setRequestError(null);
    setFailedRequest(null);
    setMessages((current) =>
      messageId
        ? current.map((message) =>
            message.id === id ? { ...message, status: "pending" } : message,
          )
        : [
            ...current,
            { id, role: "user", content: question, status: "pending" },
          ],
    );

    try {
      const chat = await sendQuestion(
        { question },
        { signal: controller.signal },
      );
      if (requestRef.current !== controller) return;
      setMessages((current) => [
        ...current.map((message) =>
          message.id === id
            ? {
                ...message,
                content: chat.question,
                status: "sent",
                chatId: chat.chat_id,
                createdAt: chat.created_at,
              }
            : message,
        ),
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: chat.answer,
          chatId: chat.chat_id,
          createdAt: chat.created_at,
        },
      ]);
    } catch (error) {
      if (requestRef.current !== controller) return;
      if (error.status === 401) {
        onUnauthorized?.();
        return;
      }
      const cancelled = error.code === "REQUEST_ABORTED";
      setMessages((current) =>
        current.map((message) =>
          message.id === id
            ? { ...message, status: cancelled ? "cancelled" : "failed" }
            : message,
        ),
      );
      setRequestError({
        message:
          error.message ||
          "답변을 받지 못했습니다. 잠시 후 다시 시도해 주세요.",
        uncertain: [
          "REQUEST_ABORTED",
          "REQUEST_TIMEOUT",
          "NETWORK_ERROR",
          "INVALID_RESPONSE",
        ].includes(error.code),
      });
      setFailedRequest({ question, messageId: id });
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsReplying(false);
      }
    }
  }

  function sendMessage() {
    if (requestRef.current) return;
    let question;
    try {
      question = normalizeQuestion(draft);
    } catch (error) {
      setValidationError(error.message);
      return;
    }
    setValidationError("");
    setDraftValue("");
    void submitQuestion(question);
  }

  function retryMessage() {
    if (failedRequest && !requestRef.current) {
      void submitQuestion(failedRequest.question, failedRequest.messageId);
    }
  }

  function cancelReply() {
    requestRef.current?.abort();
  }

  return {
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
  };
}
