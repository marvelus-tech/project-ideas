"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useFeedback } from "@/components/feedback/feedback-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FeedbackCategory } from "@/lib/feedback-validation";
import { cn } from "@/lib/utils";

const categories: { id: FeedbackCategory; label: string }[] = [
  { id: "bug", label: "Bug" },
  { id: "idea", label: "Idea" },
  { id: "love", label: "Love it" },
];

export function FeedbackDialog() {
  const { open, closeFeedback, tags } = useFeedback();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<FeedbackCategory>("idea");
  const [message, setMessage] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [includePage, setIncludePage] = useState(true);
  const [includeTrack, setIncludeTrack] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    if (open) {
      setCategory("idea");
      setMessage("");
      setReplyEmail("");
      setIncludePage(true);
      setIncludeTrack(true);
    }
  }, [open]);

  async function submit() {
    const trimmed = message.trim();
    if (trimmed.length < 1 || trimmed.length > 1000) {
      toast.error("Message must be 1–1000 characters");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message: trimmed,
          replyEmail: replyEmail.trim() || null,
          pagePath:
            includePage && tags.pagePath ? tags.pagePath : null,
          trackId: includeTrack && tags.trackId ? tags.trackId : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not send feedback");
        return;
      }
      toast.success("Thanks — feedback sent.");
      closeFeedback();
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={cn(
        "fixed top-1/2 left-1/2 z-[250] w-[min(100%,26rem)] -translate-x-1/2 -translate-y-1/2",
        "max-h-[min(92dvh,40rem)] overflow-y-auto border border-[var(--hairline)] bg-[var(--surface-panel)] p-0 text-[var(--text-primary)] shadow-xl backdrop:bg-black/65",
      )}
      aria-labelledby={titleId}
      onClose={closeFeedback}
    >
      <div className="border-b border-[var(--hairline)] px-5 py-4">
        <FeedbackDialogHeader id={titleId} onClose={closeFeedback} />
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Bugs, ideas, or anything you love. We read every note.
        </p>
      </div>

      <div className="space-y-4 px-5 py-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                category === c.id
                  ? "border-[var(--sync-core)] text-[var(--sync-core)]"
                  : "border-[var(--hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <FeedbackField label="Message">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            rows={5}
            placeholder="Tell us what you think…"
            className="resize-none border-[var(--hairline)] bg-[var(--surface-raised)]"
          />
          <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]">
            {message.length} / 1000
          </p>
        </FeedbackField>

        <FeedbackField label="Reply email (optional)">
          <Input
            type="email"
            value={replyEmail}
            onChange={(e) => setReplyEmail(e.target.value)}
            placeholder="you@example.com"
            className="border-[var(--hairline)] bg-[var(--surface-raised)]"
            autoComplete="email"
          />
        </FeedbackField>

        <div className="flex flex-wrap gap-2 text-[11px] text-[var(--text-muted)]">
          {tags.pageLabel ? (
            <ContextChip
              label={`Page · ${tags.pageLabel}`}
              active={includePage}
              onToggle={() => setIncludePage((v) => !v)}
            />
          ) : null}
          {tags.trackLabel ? (
            <ContextChip
              label={`Track · ${tags.trackLabel}`}
              active={includeTrack}
              onToggle={() => setIncludeTrack((v) => !v)}
            />
          ) : null}
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          Works signed in or signed out.
        </p>
      </div>

      <div className="flex justify-end gap-2 border-t border-[var(--hairline)] px-5 py-4">
        <Button
          type="button"
          variant="secondary"
          className="rounded-lg"
          disabled={sending}
          onClick={closeFeedback}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className="rounded-lg bg-[var(--sync-core)] text-[var(--sync-ink)] hover:bg-[var(--sync-core)]/90"
          disabled={sending}
          onClick={() => void submit()}
        >
          Send feedback
        </Button>
      </div>
    </dialog>
  );
}

function FeedbackDialogHeader({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <h2 id={id} className="text-lg font-semibold tracking-tight">
        Send feedback
      </h2>
      <button
        type="button"
        className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        onClick={onClose}
      >
        <span className="sr-only">Close</span>
        <span aria-hidden>✕</span>
      </button>
    </div>
  );
}

function FeedbackField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="text-sync-label-ui text-[var(--text-secondary)]">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function ContextChip({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "rounded-full border px-2.5 py-1",
        active
          ? "border-[var(--hairline)] bg-[var(--surface-raised)]"
          : "border-dashed border-[var(--hairline)] opacity-60 line-through",
      )}
    >
      Attached: {label}
    </button>
  );
}