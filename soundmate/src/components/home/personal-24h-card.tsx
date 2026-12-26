"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import type { Personal24hSummary } from "@/lib/personal-listening-summary";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

type SummaryResponse = {
  summary: Personal24hSummary;
};

export function Personal24hCard() {
  const [summary, setSummary] = useState<Personal24hSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/profile/listening/summary");
        if (!res.ok) return;
        const data = (await res.json()) as SummaryResponse;
        if (!cancelled) setSummary(data.summary);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section
        aria-labelledby="personal-24h-heading"
        className="sync-panel rounded-lg px-4 py-5"
        aria-busy="true"
      >
        <div className="h-28 animate-pulse rounded-md bg-[var(--surface-raised)]" />
      </section>
    );
  }

  if (!summary?.hasPlays) {
    return (
      <section
        aria-labelledby="personal-24h-heading"
        className="sync-panel rounded-lg px-4 py-6"
      >
        <h2 id="personal-24h-heading" className="text-sync-title">
          Your last 24 hours
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Play something on Spotify and we&apos;ll recap your day here — replays,
          era span, and near misses.
        </p>
      </section>
    );
  }

  const trackId = summary.mostReplayed
    ? normalizeSpotifyTrackId(summary.mostReplayed.trackId)
    : null;

  return (
    <section
      aria-labelledby="personal-24h-heading"
      className="sync-panel rounded-lg px-4 py-5"
    >
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 id="personal-24h-heading" className="text-sync-title">
          Your last 24 hours
        </h2>
        <span className="text-sync-label-tech text-[var(--text-muted)]">
          Personal
        </span>
      </div>

      {summary.mostReplayed ? (
        <div className="flex gap-3 border-b border-[var(--hairline)] pb-4">
          <AlbumArtSquare
            src={summary.mostReplayed.albumArtUrl}
            sizeClass="size-14"
            alt=""
          />
          <div className="min-w-0 flex-1">
            <p className="text-sync-label-tech text-[var(--text-muted)]">
              Most replayed
            </p>
            <p className="font-display text-lg font-semibold leading-tight text-[var(--text-primary)]">
              {summary.mostReplayed.trackName ?? "Unknown track"}
            </p>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {summary.mostReplayed.artistName}
            </p>
            <p className="mt-1 font-display text-2xl tabular-nums text-[var(--sync-core)]">
              ×{summary.mostReplayed.playCount}
            </p>
            {trackId ? (
              <SpotifyTrackAttribution trackId={trackId} className="mt-2" />
            ) : null}
          </div>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-[var(--hairline)] bg-[var(--surface-raised)]/50 px-3 py-2.5">
          <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Tracks
          </dt>
          <dd className="font-display text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {summary.pulse.totalTracks}
          </dd>
        </div>
        <div className="rounded-md border border-[var(--hairline)] bg-[var(--surface-raised)]/50 px-3 py-2.5">
          <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Artists
          </dt>
          <dd className="font-display text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {summary.pulse.uniqueArtists}
          </dd>
        </div>
        <div className="col-span-2 rounded-md border border-[var(--hairline)] bg-[var(--surface-raised)]/50 px-3 py-2.5 sm:col-span-1">
          <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Near misses
          </dt>
          <dd className="font-display text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {summary.pulse.nearMissCount}
          </dd>
        </div>
      </dl>

      {summary.eraSpan ? (
        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          Era span{" "}
          <span className="font-medium text-[var(--text-primary)]">
            {summary.eraSpan.oldestYear}
          </span>
          {" – "}
          <span className="font-medium text-[var(--text-primary)]">
            {summary.eraSpan.newestYear}
          </span>
          {" "}
          from liner notes on your plays.
        </p>
      ) : null}

      {summary.pulse.nearMissCount > 0 ? (
        <Link
          href="/matches"
          className="sync-cta-ghost mt-4 w-full justify-center text-center text-sm"
        >
          <span>See near misses on Matches</span>
          <span aria-hidden>→</span>
        </Link>
      ) : null}
    </section>
  );
}