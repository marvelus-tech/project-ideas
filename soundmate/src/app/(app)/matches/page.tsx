"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { type MatchCardData } from "@/components/match-card";
import { MatchesList } from "@/components/matches/matches-list";
import { NearMissSection } from "@/components/matches/near-miss-section";
import { matchesListsEqual } from "@/lib/matches-client";

export default function MatchesPage() {
  const { refreshPendingMatches } = useAppSession();
  const [matches, setMatches] = useState<MatchCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const animateIntro = useRef(true);

  const load = useCallback(
    async (silent: boolean) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch("/api/matches");
        if (res.ok) {
          const data = await res.json();
          const next = (data.matches ?? []) as MatchCardData[];
          setMatches((prev) =>
            matchesListsEqual(prev, next) ? prev : next,
          );
          await refreshPendingMatches(next);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [refreshPendingMatches],
  );

  useEffect(() => {
    void load(false);
    const interval = setInterval(() => void load(true), 15_000);
    return () => clearInterval(interval);
  }, [load]);

  async function respond(id: string, action: "accept" | "decline") {
    const res = await fetch(`/api/matches/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not update match");
      return;
    }
    if (data.connectionId) {
      toast.success("Connected. Open Chats to say hi.");
    } else if (action === "accept") {
      toast.message("Waiting for them to connect too.");
    }
    animateIntro.current = false;
    await load(true);
  }

  const showEmpty = !loading && matches.length === 0;

  return (
    <AppShellWithNav title="Matches" meta="Suggestions">
      <NearMissSection onConnected={() => void load(true)} />
      {loading ? (
        <p className="text-sync-label-tech text-[var(--text-muted)]">Loading</p>
      ) : showEmpty ? (
        <div className="sync-panel sync-rule-left rounded-lg px-4 py-10 text-sm leading-relaxed text-[var(--text-secondary)]">
          No active suggestions yet. We keep matches for up to 72 hours when you
          both listened to the same track within 24 hours. Background checks run
          every few minutes while matching is on.
        </div>
      ) : (
        <MatchesList
          matches={matches}
          animateIntro={animateIntro.current}
          onRespond={respond}
        />
      )}
    </AppShellWithNav>
  );
}