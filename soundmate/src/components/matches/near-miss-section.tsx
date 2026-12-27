"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

export type NearMissCard = {
  id: string;
  track: {
    id: string;
    name: string | null;
    artist: string | null;
    art: string | null;
  };
  minutesApart: number;
  peerPlayedAfterYou: boolean;
};

const demoNearMisses: NearMissCard[] = [
  {
    id: "example-near-fern",
    track: {
      id: "example-fern",
      name: "Fern",
      artist: "Hollow Grove",
      art: "/example-tracks/fern.png",
    },
    minutesApart: 12,
    peerPlayedAfterYou: true,
  },
  {
    id: "example-near-lowtide",
    track: {
      id: "example-lowtide",
      name: "Low Tide",
      artist: "Coastline Choir",
      art: "/example-tracks/lowtide.png",
    },
    minutesApart: 18,
    peerPlayedAfterYou: false,
  },
];

export function NearMissSection({
  onConnected,
  demoMode,
}: {
  onConnected?: () => void;
  demoMode?: boolean;
}) {
  const [items, setItems] = useState<NearMissCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/matches/near-misses");
      if (!res.ok) return;
      const data = await res.json();
      setItems((data.nearMisses ?? []) as NearMissCard[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (demoMode) {
      setItems(demoNearMisses);
      setLoading(false);
      return;
    }
    void load();
  }, [demoMode, load]);

  async function act(id: string, action: "connect" | "pass") {
    if (demoMode) {
      toast.message("Preview demo — example near miss only.");
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch("/api/matches/near-misses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not update");
        return;
      }
      if (action === "connect") {
        toast.success(
          data.connectionId
            ? "Connected. Open Chats to say hi."
            : "Waiting for them to connect too.",
        );
        onConnected?.();
      }
      setItems((prev) => prev.filter((x) => x.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  if (loading || items.length === 0) return null;

  return (
    <section aria-labelledby="near-miss-heading" className="mb-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2 id="near-miss-heading" className="text-sync-title">
          Near misses
        </h2>
        {demoMode ? (
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Example data
          </span>
        ) : null}
      </div>
      <p className="mb-4 text-sm text-[var(--text-secondary)]">
        Same track within 30 minutes — connect only if you both opt in.
      </p>
      <ul className="space-y-3">
        {items.map((item) => {
          const trackId = normalizeSpotifyTrackId(item.track.id);
          const title = item.track.name ?? "a track";
          const timing = item.peerPlayedAfterYou
            ? `${item.minutesApart} min after you`
            : `${item.minutesApart} min before you`;
          return (
            <li
              key={item.id}
              className="sync-panel rounded-lg p-4"
            >
              <div className="flex gap-3">
                <AlbumArtSquare
                  src={item.track.art}
                  sizeClass="size-12"
                  alt=""
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Someone played{" "}
                    <span className="font-medium text-[var(--text-primary)]">
                      {title}
                    </span>
                    {" · "}
                    {timing}
                  </p>
                  {item.track.artist ? (
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {item.track.artist}
                    </p>
                  ) : null}
                  {trackId ? (
                    <SpotifyTrackAttribution trackId={trackId} className="mt-2" />
                  ) : null}
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="sync-cta-filled flex-1 min-w-0 text-sm"
                  disabled={busyId === item.id}
                  onClick={() => void act(item.id, "connect")}
                >
                  Connect
                </button>
                <button
                  type="button"
                  className="sync-cta-ghost flex-1 min-w-0 justify-center text-sm"
                  disabled={busyId === item.id}
                  onClick={() => void act(item.id, "pass")}
                >
                  Pass
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}