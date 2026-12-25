"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ListeningShareConsentStep() {
  const [show, setShow] = useState(false);
  const [existingUser, setExistingUser] = useState(false);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch("/api/profile/listening-sharing");
      if (!res.ok || cancelled) return;
      const data = await res.json();
      if (data.promptedAt != null) return;
      const createdAt = data.profileCreatedAt
        ? new Date(data.profileCreatedAt as string).getTime()
        : 0;
      setExistingUser(Date.now() - createdAt > 10 * 60 * 1000);
      setShow(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function answer(share: boolean) {
    setSubmitting(true);
    try {
      await fetch("/api/profile/listening-sharing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ share, promptAnswered: true }),
      });
      setShow(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (!show) return null;

  const heading = existingUser
    ? "New: share your last 24 hours with connections?"
    : "Share your last 24 hours with connections?";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="listening-consent-title"
        className={cn(
          "w-full max-w-md rounded-xl border border-[var(--hairline)] bg-[var(--surface-panel)] p-5 shadow-xl",
        )}
      >
        <h2
          id="listening-consent-title"
          className="text-lg font-semibold text-[var(--text-primary)]"
        >
          {heading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          If you turn this on, people you&apos;re mutually connected with on
          Syncdify can see the tracks you played on Spotify in the past 24
          hours. Only the past 24 hours are kept, and every track links back to
          Spotify.
        </p>
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] p-3">
          <input
            id="share-24h-consent"
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-1 size-4 rounded border-[var(--hairline)] accent-[var(--sync-core)]"
          />
          <Label
            htmlFor="share-24h-consent"
            className="text-sm font-normal leading-snug text-[var(--text-primary)]"
          >
            Share my last 24 hours of listening with my connections
          </Label>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          You can change this anytime in Settings.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            className="h-11 flex-1 bg-[var(--sync-core)] text-[var(--sync-ink)] hover:bg-[var(--sync-core)]/90"
            disabled={submitting}
            onClick={() => void answer(checked)}
          >
            Continue
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 border-[var(--hairline)]"
            disabled={submitting}
            onClick={() => void answer(false)}
          >
            Not now
          </Button>
        </div>
      </div>
    </div>
  );
}