"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TrackView } from "@/components/now-playing-card";

const NOW_MS = 20_000;
const INGEST_MS = 90_000;

export function usePlaybackPoll(enabled: boolean) {
  const [track, setTrack] = useState<TrackView | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const nowTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const ingestTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const applyPayload = useCallback(
    (data: { track?: TrackView | null; playing?: boolean }) => {
      if (data.track) {
        setTrack(data.track);
        setPlaying(Boolean(data.playing));
      } else {
        setTrack(null);
        setPlaying(false);
      }
    },
    [],
  );

  const pollNow = useCallback(async () => {
    try {
      const res = await fetch("/api/playback/now");
      if (!res.ok) return;
      const data = await res.json();
      applyPayload(data);
    } catch {
      /* offline */
    }
  }, [applyPayload]);

  const ingest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/playback/ingest", { method: "POST" });
      const data = await res.json();
      if (data.skipped) return;
      applyPayload(data);
    } catch {
      /* offline */
    } finally {
      setLoading(false);
    }
  }, [applyPayload]);

  useEffect(() => {
    if (!enabled) {
      if (nowTimer.current) clearInterval(nowTimer.current);
      if (ingestTimer.current) clearInterval(ingestTimer.current);
      return;
    }
    void ingest();
    void pollNow();
    nowTimer.current = setInterval(pollNow, NOW_MS);
    ingestTimer.current = setInterval(ingest, INGEST_MS);
    return () => {
      if (nowTimer.current) clearInterval(nowTimer.current);
      if (ingestTimer.current) clearInterval(ingestTimer.current);
    };
  }, [enabled, ingest, pollNow]);

  return { track, playing, loading, refresh: ingest };
}