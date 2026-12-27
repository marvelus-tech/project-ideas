"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import type { MatchCardData } from "@/components/match-card";
import { MatchesSidebar } from "@/components/matches/matches-sidebar";
import { OverlapMatchCard } from "@/components/matches/overlap-match-card";
import { NearMissSection } from "@/components/matches/near-miss-section";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { EmptyOverlapState } from "@/components/overlap/empty-overlap-state";
import { usePreviewDemo } from "@/hooks/use-preview-demo";
import { exampleMatches } from "@/lib/example-fixtures";
import { matchesListsEqual } from "@/lib/matches-client";

function partitionMatches(matches: MatchCardData[]) {
  const wantsConnect: MatchCardData[] = [];
  const rest: MatchCardData[] = [];
  for (const m of matches) {
    if (
      m.status !== "connected" &&
      m.myStatus === "pending" &&
      m.theirStatus === "accepted"
    ) {
      wantsConnect.push(m);
    } else {
      rest.push(m);
    }
  }
  return { wantsConnect, rest };
}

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

  const { wantsConnect, rest } = useMemo(
    () => partitionMatches(matches),
    [matches],
  );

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
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_min(100%,22rem)] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          {loading ? (
            <p className="text-sync-meta animate-pulse">Loading matches…</p>
          ) : showEmpty ? (
            <EmptyOverlapState
              title="No matches yet"
              body="When someone shares a listen with you, they will show up here. Matches wait — no need to stay online."
            />
          ) : (
            <div className="space-y-8">
              {wantsConnect.length > 0 ? (
                <section>
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                      Wants to connect
                    </h2>
                    {demoActive ? (
                      <ExampleBadge className="shrink-0 whitespace-nowrap" />
                    ) : null}
                  </div>
                  <ul className="space-y-4">
                    {wantsConnect.map((match, i) => (
                      <motion.li
                        key={match.id}
                        initial={animateIntro.current ? { opacity: 0, y: 8 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: animateIntro.current ? i * 0.05 : 0 }}
                      >
                        <OverlapMatchCard
                          match={match}
                          onRespond={respond}
                          featured
                        />
                      </motion.li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {rest.length > 0 ? (
                <section>
                  <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold">
                    Suggestions
                  </h2>
                  <ul className="space-y-4">
                    {rest.map((match, i) => (
                      <motion.li
                        key={match.id}
                        initial={animateIntro.current ? { opacity: 0, y: 8 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: animateIntro.current ? (wantsConnect.length + i) * 0.05 : 0,
                        }}
                      >
                        <OverlapMatchCard match={match} onRespond={respond} />
                      </motion.li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          )}

          {!loading && !showEmpty ? (
            <section className="mt-10 border-t border-[var(--hairline)] pt-8">
              <NearMissSection onConnected={() => void load(true)} demoMode={demoActive} />
            </section>
          ) : null}
        </div>
        <MatchesSidebar demo={demoActive} />
      </div>
    </AppShellWithNav>
  );
}