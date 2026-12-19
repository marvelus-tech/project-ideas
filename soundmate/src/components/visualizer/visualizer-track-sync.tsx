"use client";

import { useEffect } from "react";
import { useAppSession } from "@/components/app-session-provider";
import { useVisualizerTrackSetter } from "@/components/visualizer/visualizer-track-context";

/** Publishes current playback track id for the global visualizer (app routes only). */
export function VisualizerTrackSync({ children }: { children: React.ReactNode }) {
  const { track } = useAppSession();
  const setTrackId = useVisualizerTrackSetter();

  useEffect(() => {
    setTrackId(track?.id ?? null);
    return () => setTrackId(null);
  }, [track?.id, setTrackId]);

  return children;
}