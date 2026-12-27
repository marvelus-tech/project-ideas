"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { MatchCard, type MatchCardData } from "@/components/match-card";
import { NearMissSection } from "@/components/matches/near-miss-section";
import {
  MATCH_PERIOD_LABELS,
  MATCH_PERIOD_ORDER,
  type MatchPeriodId,
} from "@/lib/match-periods";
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

  const grouped = useMemo(() => {
    const buckets = new Map<MatchPeriodId, MatchCardData[]>();
    for (const period of MATCH_PERIOD_ORDER) {
      buckets.set(period, []);
    }
    for (const match of matches) {
      const period = match.matchPeriod ?? "recent";
      buckets.get(period)?.push(match);
    }
    return MATCH_PERIOD_ORDER.map((period) => ({
      period,
      label: MATCH_PERIOD_LABELS[period],
      items: buckets.get(period) ?? [],
    })).filter((section) => section.items.length > 0);
  }, [matches]);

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
        <div className="space-y-8">
          {grouped.map((section) => (
            <section key={section.period} aria-labelledby={`matches-${section.period}`}>
              <h2
                id={`matches-${section.period}`}
                className="mb-3 text-sync-label-tech text-[var(--text-muted)]"
              >
                {section.label}
              </h2>
              <ul className="space-y-4">
                {section.items.map((match, i) => (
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
            </section>
          ))}
        </div>
      )}
    </AppShellWithNav>
  );
}