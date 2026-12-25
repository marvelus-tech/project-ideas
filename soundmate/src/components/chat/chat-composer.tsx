"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChatComposerProps = {
  disabled?: boolean;
  onSend: (body: string) => Promise<boolean>;
  placeholder?: string;
  prefill?: string | null;
  onPrefillConsumed?: () => void;
};

export function ChatComposer({
  disabled,
  onSend,
  placeholder = "Message…",
  prefill,
  onPrefillConsumed,
}: ChatComposerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const el = inputRef.current;
    if (!el || !prefill) return;
    el.value = prefill;
    el.focus();
    onPrefillConsumed?.();
  }, [prefill, onPrefillConsumed]);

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
          "h-11 min-w-0 flex-1 rounded-lg border border-[var(--hairline)] bg-[var(--surface-panel)] px-4 text-base outline-none",
          "placeholder:text-[var(--text-muted)] focus-visible:border-[var(--sync-core)] focus-visible:ring-2 focus-visible:ring-[var(--sync-core)]/25",
          "disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        )}
      />
      <Button
        type="submit"
        className="h-11 shrink-0 rounded-lg bg-[var(--sync-core)] px-5 text-[var(--sync-ink)] hover:bg-[var(--sync-core)]/90"
        disabled={disabled || sending}
      >
        Send
      </Button>
    </form>
  );
}