"use client";

import { useEffect, useState } from "react";
import { pickIcebreakerCard } from "@/lib/liner-notes/build-cards";
import type { LinerNoteCard } from "@/lib/liner-notes/types";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { cn } from "@/lib/utils";

export function MatchIcebreakerChip({
  trackId,
  trackName,
  onUse,
  className,
}: {
  trackId: string | null | undefined;
  trackName?: string | null;
  onUse: (text: string) => void;
  className?: string;
}) {
  const id = normalizeSpotifyTrackId(trackId);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setText(null);
      return;
    }
    let cancelled = false;
    void fetch(`/api/tracks/${encodeURIComponent(id)}/liner-notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { cards?: LinerNoteCard[] } | null) => {
        if (cancelled) return;
        const ice = pickIcebreakerCard(data?.cards ?? [], trackName);
        setText(ice?.text ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [id, trackName]);

  if (!text) return null;

  return (
    <button
      type="button"
      className={cn(
        "w-full rounded-lg border border-[var(--sync-core)]/35 bg-[var(--sync-core)]/10 px-3 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--sync-core)]/15",
        className,
      )}
      onClick={() => onUse(text)}
    >
      <span className="text-sync-label-tech text-[var(--sync-core)]">Icebreaker</span>
      <span className="mt-1 block leading-snug">{text}</span>
    </button>
  );
}