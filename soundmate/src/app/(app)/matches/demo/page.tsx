"use client";

import { notFound } from "next/navigation";
import { AppShellWithNav } from "@/components/app-shell";
import { MatchesList } from "@/components/matches/matches-list";
import { buildMatchesDemoFixtures } from "@/lib/matches-demo-fixtures";

const DEMO_ENABLED = process.env.NEXT_PUBLIC_MATCHES_DEMO === "1";

export default function MatchesDemoPage() {
  if (!DEMO_ENABLED) {
    notFound();
  }

  const matches = buildMatchesDemoFixtures();

  return (
    <AppShellWithNav title="Matches" meta="Suggestions (demo)">
      <p className="mb-4 text-xs text-[var(--text-muted)]">
        Demo data for screenshots — same Matches UI as production.
      </p>
      <MatchesList
        matches={matches}
        animateIntro={false}
        onRespond={() => {}}
      />
    </AppShellWithNav>
  );
}