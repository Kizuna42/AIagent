"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useRef, useState } from "react";
import { ChatInput } from "./chat-input";
import { ChatMessage } from "./chat-message";

const transport = new DefaultChatTransport({
  api: "/api/search/chat",
  prepareSendMessagesRequest: ({ messages }) => ({
    body: {
      messages: messages.flatMap(({ role, parts }) => {
        const text = parts.filter(part => part.type === "text").map(part => part.text).join("\n").trim();
        if (!text || role === "system") return [];
        return [{ role, parts: [{ type: "text", text: text.slice(0, role === "user" ? 500 : 1500) }] }];
      }).slice(-9),
    },
  }),
  fetch: async (url, init) => {
    const response = await fetch(url, init);
    if (response.ok) return response;
    if (response.status === 401) throw new Error("login");
    if (response.status === 429) throw new Error("limit");
    throw new Error("search");
  },
});

export function ChatContainer() {
  const beforeSend = useRef<UIMessage[]>([]);
  const [stopped, setStopped] = useState(false);
  const { messages, sendMessage, status, error, clearError, stop, setMessages } = useChat({
    transport,
    onFinish: ({ isAbort, isError, isDisconnect }) => {
      if (isAbort || isError || isDisconnect) {
        setMessages(beforeSend.current);
        setStopped(isAbort);
      }
    },
  });
  const pending = status === "submitted" || status === "streaming";
  const [lastQuestion, setLastQuestion] = useState("");
  return (
    <div className="mt-8">
      <div className="space-y-6">
        {messages.map(message => <ChatMessage key={message.id} message={message} />)}
      </div>
      <p role="status" className="text-sm text-muted-foreground my-4">
        {pending && (status === "submitted" ? "質問を送信中…" : "資料を確認して回答を作成中…")}
        {!pending && stopped && "検索を停止しました。"}
      </p>
      {error && (
        <p className="text-destructive mb-3" role="alert">
          {error.message === "login"
            ? <a className="underline" href="/auth/login">再度ログインしてください。</a>
            : error.message === "timeout" ? "45秒以内に回答を作成できませんでした。質問を短くしてお試しください。"
            : error.message === "limit" ? "送信回数の上限に達しました。1分後にお試しください。"
            : "検索を完了できませんでした。時間をおいて再度お試しください。"}
        </p>
      )}
      <ChatInput isLoading={pending} stop={stop}
        failedText={error || stopped ? lastQuestion : undefined}
        onSendMessage={text => {
          beforeSend.current = messages.slice();
          setStopped(false);
          clearError();
          setLastQuestion(text);
          void sendMessage({ text });
        }} />
    </div>
  );
}
