"use client";

import { useEffect } from "react";
import { useFeedback } from "@/components/feedback/feedback-context";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

export function TrackFeedbackTags({
  trackId,
  trackName,
}: {
  trackId?: string | null;
  trackName?: string | null;
}) {
  const { setTags } = useFeedback();
  const id = normalizeSpotifyTrackId(trackId);

  useEffect(() => {
    if (id && trackName) {
      setTags({ trackId: id, trackLabel: trackName });
    } else {
      setTags({ trackId: null, trackLabel: null });
    }
  }, [id, trackName, setTags]);

  return null;
}