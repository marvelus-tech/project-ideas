"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LinerNoteCard } from "@/components/liner-notes/liner-note-card";
import { pickIcebreakerCard } from "@/lib/liner-notes/build-cards";
import type { LinerNotesPayload } from "@/lib/liner-notes/types";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { cn } from "@/lib/utils";

export function LinerNotesSection({
  trackId,
  trackName,
  className,
}: {
  trackId: string | null | undefined;
  trackName?: string | null;
  className?: string;
}) {
  const router = useRouter();
  const id = normalizeSpotifyTrackId(trackId);
  const [data, setData] = useState<LinerNotesPayload | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetch(`/api/tracks/${encodeURIComponent(id)}/liner-notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload: LinerNotesPayload | null) => {
        if (!cancelled) setData(payload);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id || !trackName) return null;

  return (
    <section
      className={cn("space-y-4", className)}
      aria-labelledby="liner-notes-heading"
    >
      <div className="flex items-end justify-between gap-4">
        <h2 id="liner-notes-heading" className="text-sync-title">
          Live liner notes
        </h2>
        <span className="text-sync-label-tech text-[var(--text-muted)]">
          About this track
        </span>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading liner notes">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-lg bg-[var(--surface-raised)]"
            />
          ))}
        </div>
      ) : data?.cards?.length ? (
        <div className="space-y-3">
          {data.cards.map((card) => (
            <LinerNoteCard key={card.kind} card={card} />
          ))}
          <MatchIcebreakerAction
            trackId={id}
            trackName={trackName}
            cards={data.cards}
            onNavigate={router.push}
          />
        </div>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">
          No liner notes for this track yet.
        </p>
      )}
    </section>
  );
}

function MatchIcebreakerAction({
  trackId,
  trackName,
  cards,
  onNavigate,
}: {
  trackId: string;
  trackName: string;
  cards: LinerNotesPayload["cards"];
  onNavigate: (path: string) => void;
}) {
  const icebreaker = pickIcebreakerCard(cards, trackName);
  if (!icebreaker) return null;

  return (
    <button
      type="button"
      className="sync-cta-ghost w-full justify-center border border-[var(--sync-core)]/40 text-[var(--sync-core)]"
      onClick={() => void queueIcebreaker(trackId, icebreaker.text, onNavigate)}
    >
      <span aria-hidden>+</span>
      <span>Use as match icebreaker</span>
    </button>
  );
}

async function queueIcebreaker(
  trackId: string,
  text: string,
  onNavigate: (path: string) => void,
) {
  const res = await fetch("/api/matches");
  if (!res.ok) {
    toast.error("Could not load matches");
    return;
  }
  const data = await res.json();
  const matches = (data.matches ?? []) as {
    track?: { id?: string };
    connectionId?: string | null;
    status?: string;
  }[];
  const match = matches.find(
    (m) =>
      normalizeSpotifyTrackId(m.track?.id) === trackId &&
      m.status === "connected" &&
      m.connectionId,
  );
  if (match?.connectionId) {
    const q = new URLSearchParams({ prefill: text });
    onNavigate(`/chat/${match.connectionId}?${q.toString()}`);
    return;
  }
  toast.message("Connect on a match for this track to use this icebreaker in chat.");
}