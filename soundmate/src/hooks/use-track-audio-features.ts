"use client";

import { useEffect, useState } from "react";
import type { TrackAudioFeatures } from "@/lib/visualizer/mood";

const cache = new Map<string, { at: number; features: TrackAudioFeatures }>();
const CACHE_MS = 10 * 60 * 1000;

export function useTrackAudioFeatures(trackId: string | null | undefined) {
  const [features, setFeatures] = useState<TrackAudioFeatures | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!trackId) {
      setFeatures(null);
      return;
    }

    const cached = cache.get(trackId);
    if (cached && Date.now() - cached.at < CACHE_MS) {
      setFeatures(cached.features);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`/api/tracks/${encodeURIComponent(trackId)}/audio-features`)
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json() as Promise<{ features: TrackAudioFeatures }>;
      })
      .then((data) => {
        if (cancelled || !data?.features) return;
        cache.set(trackId, { at: Date.now(), features: data.features });
        setFeatures(data.features);
      })
      .catch(() => {
        /* ambient mode continues */
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [trackId]);

  return { features, loading };
}