"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import Image from "next/image";
import { MiniWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { accentWashForArt } from "@/lib/album-art-accent";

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
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => {
          const trackId = normalizeSpotifyTrackId(item.track.id);
          const title = item.track.name ?? "a track";
          const timing = item.peerPlayedAfterYou
            ? `${item.minutesApart} min after you`
            : `${item.minutesApart} min before you`;
          const wash = accentWashForArt(item.track.art);
          return (
            <li key={item.id}>
              <SyncSurface accentWash={wash} className="flex h-full flex-col p-4">
                <div className="flex gap-3">
                  {item.track.art ? (
                    <Image
                      src={item.track.art}
                      alt=""
                      width={72}
                      height={72}
                      className="size-[4.5rem] shrink-0 rounded-lg shadow-[0_12px_28px_-10px_rgba(0,0,0,0.85)]"
                    />
                  ) : (
                    <AlbumArtSquare src={item.track.art} sizeClass="size-[4.5rem]" alt="" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Someone · Lisbon
                    </p>
                    <p className="font-[family-name:var(--font-display)] text-lg font-semibold leading-tight">
                      {title}
                    </p>
                    {item.track.artist ? (
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {item.track.artist}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <MiniWaveform className="h-3 w-10 shrink-0" />
                  <p className="text-xs text-[var(--text-secondary)]">{timing}</p>
                </div>
                {trackId ? (
                  <SpotifyTrackAttribution trackId={trackId} className="mt-2" />
                ) : null}
                <div className="mt-4 flex gap-2">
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
              </SyncSurface>
            </li>
          );
        })}
      </ul>
    </section>
  );
}