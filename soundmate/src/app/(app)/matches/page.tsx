"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { MatchCard, type MatchCardData } from "@/components/match-card";
import { NearMissSection } from "@/components/matches/near-miss-section";
import { EmptyOverlapState } from "@/components/overlap/empty-overlap-state";
import { usePreviewDemo } from "@/hooks/use-preview-demo";
import { exampleMatches } from "@/lib/example-fixtures";
import { matchesListsEqual } from "@/lib/matches-client";

export default function MatchesPage() {
  const { refreshPendingMatches } = useAppSession();
  const { active: demoActive, ready: demoReady } = usePreviewDemo();
  const [matches, setMatches] = useState<MatchCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const animateIntro = useRef(true);

  const load = useCallback(
    async (silent: boolean) => {
      if (demoActive) {
        setMatches(exampleMatches);
        await refreshPendingMatches(exampleMatches);
        setLoading(false);
        return;
      }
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
    [demoActive, refreshPendingMatches],
  );

  useEffect(() => {
    if (!demoReady) return;
    void load(false);
    if (demoActive) return;
    const interval = setInterval(() => void load(true), 15_000);
    return () => clearInterval(interval);
  }, [demoActive, demoReady, load]);

  async function respond(id: string, action: "accept" | "decline") {
    if (demoActive) {
      toast.message("Preview demo — example match only.");
      return;
    }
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

  const showEmpty = !loading && matches.length === 0 && !demoActive;

  return (
    <AppShellWithNav
      title="Matches"
      description="People who played what you played in the last 24 hours."
    >
      <NearMissSection onConnected={() => void load(true)} demoMode={demoActive} />
      {loading ? (
        <p className="text-sync-meta animate-pulse">Loading matches…</p>
      ) : showEmpty ? (
        <EmptyOverlapState
          title="No matches yet"
          body="When someone shares a listen with you, they will show up here. Matches wait — no need to stay online."
        />
      ) : (
        <ul className="space-y-4">
          {matches.map((match, i) => (
            <motion.li
              key={match.id}
              initial={animateIntro.current ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: animateIntro.current ? i * 0.05 : 0 }}
            >
              <MatchCard match={match} onRespond={respond} />
            </motion.li>
          ))}
        </ul>
      )}
    </AppShellWithNav>
  );
}