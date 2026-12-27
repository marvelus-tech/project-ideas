"use client";

import { motion } from "framer-motion";
import { MatchCard, type MatchCardData } from "@/components/match-card";
import {
  MATCH_PERIOD_LABELS,
  MATCH_PERIOD_ORDER,
  type MatchPeriodId,
} from "@/lib/match-periods";

export function MatchesList({
  matches,
  animateIntro,
  onRespond,
}: {
  matches: MatchCardData[];
  animateIntro: boolean;
  onRespond: (id: string, action: "accept" | "decline") => void;
}) {
  const connected = matches.filter((m) => m.status === "connected");
  const pending = matches.filter((m) => m.status === "pending");

  const buckets = new Map<MatchPeriodId, MatchCardData[]>();
  for (const period of MATCH_PERIOD_ORDER) {
    buckets.set(period, []);
  }
  for (const match of pending) {
    const period = match.matchPeriod ?? "recent";
    buckets.get(period)?.push(match);
  }

  const grouped = MATCH_PERIOD_ORDER.map((period) => ({
    period,
    label: MATCH_PERIOD_LABELS[period],
    items: buckets.get(period) ?? [],
  })).filter((section) => section.items.length > 0);

  let motionIndex = 0;

  return (
    <div className="space-y-8">
      {connected.length > 0 ? (
        <section aria-labelledby="matches-connected">
          <h2
            id="matches-connected"
            className="mb-3 text-sync-label-tech text-[var(--text-muted)]"
          >
            Connected
          </h2>
          <ul className="space-y-4">
            {connected.map((match) => {
              const i = motionIndex++;
              return (
                <motion.li
                  key={match.id}
                  initial={animateIntro ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: animateIntro ? i * 0.05 : 0 }}
                >
                  <MatchCard match={match} onRespond={onRespond} />
                </motion.li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {grouped.map((section) => (
        <section key={section.period} aria-labelledby={`matches-${section.period}`}>
          <h2
            id={`matches-${section.period}`}
            className="mb-3 text-sync-label-tech text-[var(--text-muted)]"
          >
            {section.label}
          </h2>
          <ul className="space-y-4">
            {section.items.map((match) => {
              const i = motionIndex++;
              return (
                <motion.li
                  key={match.id}
                  initial={animateIntro ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: animateIntro ? i * 0.05 : 0 }}
                >
                  <MatchCard match={match} onRespond={onRespond} />
                </motion.li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}