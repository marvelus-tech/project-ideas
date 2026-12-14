"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { MatchCard, type MatchCardData } from "@/components/match-card";
import { Card, CardContent } from "@/components/ui/card";

export default function MatchesPage() {
  const { refreshPendingMatches } = useAppSession();
  const [matches, setMatches] = useState<MatchCardData[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/matches");
    if (res.ok) {
      const data = await res.json();
      setMatches(data.matches ?? []);
    }
    setLoading(false);
    await refreshPendingMatches();
  }, [refreshPendingMatches]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15_000);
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
      toast.success("Connected. Open Chat to say hi.");
    } else if (action === "accept") {
      toast.message("Waiting for them to connect too.");
    }
    load();
  }

  return (
    <AppShellWithNav title="Matches">
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : matches.length === 0 ? (
        <Card className="glass-panel border-white/10 bg-transparent">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No active suggestions yet. If you both listened within 24 hours,
            open Matches again later; the countdown starts from when your listens
            overlapped.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {matches.map((match, i) => (
            <motion.li
              key={match.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <MatchCard match={match} onRespond={respond} />
            </motion.li>
          ))}
        </ul>
      )}
    </AppShellWithNav>
  );
}