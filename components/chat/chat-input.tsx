"use client";

import { useState, useRef } from "react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  stop: () => void;
  failedText?: string;
}

export function ChatInput({ onSendMessage, isLoading, stop, failedText }: ChatInputProps) {
  const [input, setInput] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <form className="sticky bottom-0 py-4 bg-background" onSubmit={event => {
      event.preventDefault();
      if (!input.trim() || isLoading) return;
      onSendMessage(input.trim());
      setInput("");
      field.current?.focus();
    }}>
      <div className="rounded-xl bg-card border border-input p-3">
        <textarea ref={field} className="w-full bg-transparent px-2 py-1 resize-y" rows={2}
          aria-label="Web検索の質問" maxLength={500} placeholder="質問を入力" value={input}
          onChange={event => setInput(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }} />
        <div className="flex items-center justify-between gap-3">
          {failedText && !input ? (
            <button type="button" className="underline" onClick={() => { setInput(failedText); field.current?.focus(); }}>質問を戻す</button>
          ) : <span className="text-muted-foreground text-sm px-2">{input.length} / 500</span>}
          {isLoading ? <button type="button" className="submit" onClick={stop}>停止</button>
            : <button type="submit" className="submit" disabled={!input.trim()}>検索</button>}
        </div>
      </div>
    </form>
  );
}
