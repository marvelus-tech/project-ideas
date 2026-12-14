"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { TrackView } from "@/components/now-playing-card";
import { usePlaybackPoll } from "@/hooks/use-playback-poll";
import { countPendingMatches, type MatchBadgeRow } from "@/lib/pending-matches";

type AppSessionContextValue = {
  matchingEnabled: boolean;
  hasSpotify: boolean;
  profileReady: boolean;
  pendingMatchCount: number;
  setMatchingEnabled: (enabled: boolean) => Promise<void>;
  refreshPendingMatches: () => Promise<void>;
  track: TrackView | null;
  playing: boolean;
  playbackLoading: boolean;
  refreshPlayback: () => Promise<void>;
};

const AppSessionContext = createContext<AppSessionContextValue | null>(null);

export function useAppSession() {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error("useAppSession must be used within AppSessionProvider");
  }
  return ctx;
}

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [matchingEnabled, setMatchingEnabledState] = useState(false);
  const [hasSpotify, setHasSpotify] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [pendingMatchCount, setPendingMatchCount] = useState(0);

  const pollEnabled = profileReady && matchingEnabled && hasSpotify;
  const { track, playing, loading, refresh } = usePlaybackPoll(pollEnabled);

  const refreshPendingMatches = useCallback(async () => {
    try {
      const res = await fetch("/api/matches");
      if (!res.ok) {
        setPendingMatchCount(0);
        return;
      }
      const data = await res.json();
      const rows = (data.matches ?? []) as MatchBadgeRow[];
      setPendingMatchCount(countPendingMatches(rows));
    } catch {
      setPendingMatchCount(0);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile");
      if (!res.ok) return;
      const data = await res.json();
      if (data?.profile) {
        setMatchingEnabledState(Boolean(data.profile.matchingEnabled));
        setHasSpotify(Boolean(data.profile.hasSpotify));
      }
    } finally {
      setProfileReady(true);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!profileReady) return;
    void refreshPendingMatches();
    const interval = setInterval(refreshPendingMatches, 15_000);
    return () => clearInterval(interval);
  }, [profileReady, matchingEnabled, refreshPendingMatches]);

  const setMatchingEnabled = useCallback(async (enabled: boolean) => {
    setMatchingEnabledState(enabled);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchingEnabled: enabled }),
    });
    if (enabled) refresh();
    await refreshPendingMatches();
  }, [refresh, refreshPendingMatches]);

  return (
    <AppSessionContext.Provider
      value={{
        matchingEnabled,
        hasSpotify,
        profileReady,
        pendingMatchCount,
        setMatchingEnabled,
        refreshPendingMatches,
        track,
        playing,
        playbackLoading: loading,
        refreshPlayback: refresh,
      }}
    >
      {children}
    </AppSessionContext.Provider>
  );
}