"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  putMeOnPrefill,
  type TrackReactionKind,
} from "@/lib/track-reactions";

const PILL_META: {
  kind: TrackReactionKind;
  label: string;
  emoji?: string;
}[] = [
  { kind: "save", label: "Save" },
  { kind: "fire", label: "", emoji: "🔥" },
  { kind: "put_me_on", label: "Put me on" },
];

export function TrackReactionPills({
  connectionId,
  trackId,
  trackName,
  artistName,
  activeReactions,
  reactionsEnabled,
  degraded,
  onPutMeOn,
  onReactionsChange,
}: {
  connectionId: string;
  trackId: string;
  trackName: string | null;
  artistName: string | null;
  activeReactions: Set<TrackReactionKind>;
  reactionsEnabled: boolean;
  degraded?: boolean;
  onPutMeOn: (prefill: string) => void;
  onReactionsChange?: (kind: TrackReactionKind, active: boolean) => void;
}) {
  const [pending, setPending] = useState<TrackReactionKind | null>(null);
  const [localActive, setLocalActive] = useState(activeReactions);

  const syncActive = useCallback(
    (next: Set<TrackReactionKind>) => {
      setLocalActive(next);
    },
    [],
  );

  useEffect(() => {
    syncActive(activeReactions);
  }, [activeReactions, syncActive]);

  if (!reactionsEnabled || degraded) return null;

  async function toggle(kind: TrackReactionKind) {
    if (pending) return;
  const prev = new Set(localActive);
    const wasActive = prev.has(kind);
    const optimistic = new Set(prev);
    if (wasActive) optimistic.delete(kind);
    else optimistic.add(kind);
    syncActive(optimistic);
    setPending(kind);

    if (kind === "put_me_on" && !wasActive) {
      onPutMeOn(putMeOnPrefill(trackName));
    }

    try {
      const res = await fetch(
        `/api/connections/${connectionId}/reactions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackId,
            trackName,
            artistName,
            reaction: kind,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok || data.degraded) {
        syncActive(prev);
        return;
      }
      const next = new Set(prev);
      if (data.active) next.add(kind);
      else next.delete(kind);
      syncActive(next);
      onReactionsChange?.(kind, Boolean(data.active));
    } catch {
      syncActive(prev);
    } finally {
      setPending(null);
    }
  }

  return (
    <div
      className="mt-2 flex flex-wrap gap-1.5"
      role="group"
      aria-label={`Reactions for ${trackName ?? "track"}`}
    >
      {PILL_META.map(({ kind, label, emoji }) => {
        const isOn = localActive.has(kind);
        return (
          <button
            key={kind}
            type="button"
            disabled={pending !== null}
            aria-pressed={isOn}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sync-core)]",
              isOn
                ? "border-[var(--sync-core)]/50 bg-[var(--sync-core)]/15 text-[var(--sync-core)]"
                : "border-[var(--hairline)] bg-[var(--surface-void)]/60 text-[var(--text-secondary)] hover:border-[var(--sync-core)]/30 hover:text-[var(--text-primary)]",
              pending === kind && "opacity-70",
            )}
            onClick={() => void toggle(kind)}
          >
            {emoji ? (
              <span aria-hidden className="text-xs leading-none">
                {emoji}
              </span>
            ) : null}
            <span>{label || null}</span>
            {!label && emoji ? <span className="sr-only">Fire</span> : null}
          </button>
        );
      })}
    </div>
  );
}