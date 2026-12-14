"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChatComposerProps = {
  disabled?: boolean;
  onSend: (body: string) => Promise<boolean>;
  placeholder?: string;
};

export function ChatComposer({
  disabled,
  onSend,
  placeholder = "Message…",
}: ChatComposerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const el = inputRef.current;
    if (!el || disabled || sending) return;
    const body = el.value.trim();
    if (!body) return;
    el.value = "";
    setSending(true);
    try {
      const ok = await onSend(body);
      if (!ok) el.value = body;
    } finally {
      setSending(false);
      el.focus();
    }
  }

  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="flex items-center gap-2 px-4 pt-2"
    >
      <input
        ref={inputRef}
        type="text"
        name="body"
        autoComplete="off"
        enterKeyHint="send"
        disabled={disabled || sending}
        placeholder={placeholder}
        className={cn(
          "h-11 min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4 text-base outline-none",
          "placeholder:text-muted-foreground focus-visible:border-[var(--brand)]/40 focus-visible:ring-2 focus-visible:ring-[var(--brand)]/20",
          "disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        )}
      />
      <Button
        type="submit"
        className="h-11 shrink-0 rounded-full px-5"
        disabled={disabled || sending}
      >
        Send
      </Button>
    </form>
  );
}