"use client";

import { useEffect, useState } from "react";
import { LinerNotesSheet } from "@/components/liner-notes/liner-notes-sheet";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import type { ListeningFeedItem } from "@/lib/listening-feed";
import { formatRelativeAge } from "@/lib/listening-feed";

export function OwnListeningPreview() {
  const [items, setItems] = useState<ListeningFeedItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sheetTrack, setSheetTrack] = useState<ListeningFeedItem | null>(null);

  useEffect(() => {
    void fetch("/api/profile/listening")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setItems(data?.items ?? []);
        setLoaded(true);
      });
  }, []);

  if (!loaded) {
    return (
      <p className="text-xs text-[var(--text-muted)]">Loading your preview…</p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-xs text-[var(--text-secondary)]">
        Nothing captured in the past 24 hours yet.
      </p>
    );
  }

  return (
    <>
    <ul className="mt-2 space-y-2">
      {items.slice(0, 5).map((item) => (
        <li
          key={`${item.trackId}-${item.lastSeenAt}`}
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] p-2 text-left hover:bg-[var(--surface-panel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sync-core)]"
            onClick={() => setSheetTrack(item)}
          >
          <AlbumArtSquare src={item.albumArtUrl} sizeClass="size-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {item.trackName ?? "Track"}
            </p>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {item.artistName} · {formatRelativeAge(item.lastSeenAt)}
            </p>
            <SpotifyTrackAttribution
              trackId={item.trackId}
              className="mt-1"
            />
          </div>
          </button>
        </li>
      ))}
    </ul>
    <LinerNotesSheet
      open={sheetTrack != null}
      onClose={() => setSheetTrack(null)}
      trackId={sheetTrack?.trackId ?? ""}
      trackName={sheetTrack?.trackName ?? "Track"}
      artistName={sheetTrack?.artistName}
      albumArtUrl={sheetTrack?.albumArtUrl}
    />
    </>
  );
}