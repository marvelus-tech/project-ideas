"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TrackView } from "@/components/now-playing-card";

const POLL_MS = 20_000;

export function usePlaybackPoll(enabled: boolean) {
  const [track, setTrack] = useState<TrackView | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const ingest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/playback/ingest", { method: "POST" });
      const data = await res.json();
      if (data.track) {
        setTrack(data.track);
        setPlaying(Boolean(data.playing));
      } else if (!data.skipped) {
        setTrack(null);
        setPlaying(false);
      }
    } catch {
      // offline / misconfigured
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (timer.current) clearInterval(timer.current);
      return;
    }
    ingest();
    timer.current = setInterval(ingest, POLL_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [enabled, ingest]);

  return { track, playing, loading, refresh: ingest };
}