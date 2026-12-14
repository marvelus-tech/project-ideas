"use client";

import { memo, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  formatMessageTimestamp,
  shouldShowMessageTimestamp,
} from "@/lib/chat-time";

export type ChatMessage = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

function MessageBubble({
  message,
  mine,
}: {
  message: ChatMessage;
  mine: boolean;
}) {
  return (
    <span
      className={cn(
        "max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug",
        mine
          ? "bg-[var(--brand)] text-black"
          : "border border-white/10 bg-white/[0.06] text-foreground",
      )}
    >
      {message.body}
    </span>
  );
}

const Bubble = memo(MessageBubble);

export const ChatMessageList = memo(function ChatMessageList({
  messages,
  selfId,
}: {
  messages: ChatMessage[];
  selfId: string | null;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const prevCount = useRef(0);

  useEffect(() => {
    if (messages.length === 0) return;
    const grew = messages.length > prevCount.current;
    prevCount.current = messages.length;
    if (grew) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <p className="px-2 py-6 text-center text-xs leading-relaxed text-muted-foreground">
        Say hi — you matched on the same listening moment.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-1 px-1 py-2">
      {messages.map((m, i) => {
        const mine = selfId !== null && m.sender_id === selfId;
        const showTime = shouldShowMessageTimestamp(messages, i);
        return (
          <li key={m.id} className="flex flex-col gap-1">
            {showTime ? (
              <time
                dateTime={m.created_at}
                className="py-1 text-center text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
              >
                {formatMessageTimestamp(m.created_at)}
              </time>
            ) : null}
            <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <Bubble message={m} mine={mine} />
            </div>
          </li>
        );
      })}
      <div ref={endRef} className="h-px shrink-0" aria-hidden />
    </ul>
  );
});