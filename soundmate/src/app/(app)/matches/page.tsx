"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { MatchCountdown } from "@/components/match-countdown";
import { isExpired } from "@/lib/match-expiry";

type MatchRow = {
  id: string;
  track: { name: string; artist: string; art: string | null };
  myStatus: string;
  theirStatus: string;
  status: string;
  connectionId?: string | null;
  peer: { display_name: string; avatar_url?: string | null };
  expiresAt?: string | null;
};

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/matches");
    if (res.ok) {
      const data = await res.json();
      setMatches(data.matches ?? []);
    }
    setLoading(false);
  }, []);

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
      toast.success("Connected. Say hi.");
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
              <Card className="glass-panel border-white/10 bg-transparent">
                <CardContent className="space-y-4 p-4">
                  <div className="flex gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10">
                      {match.track.art ? (
                        <Image
                          src={match.track.art}
                          alt=""
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{match.track.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {match.track.artist}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-8">
                      <AvatarImage src={match.peer.avatar_url ?? undefined} />
                      <AvatarFallback>
                        {match.peer.display_name?.slice(0, 1) ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{match.peer.display_name}</span>
                  </div>
                  {match.status === "pending" && match.expiresAt ? (
                    <MatchCountdown expiresAt={match.expiresAt} />
                  ) : null}
                  {match.status === "connected" ? (
                    match.connectionId ? (
                      <Link
                        href={`/chat/${match.connectionId}`}
                        className={cn(
                          buttonVariants(),
                          "inline-flex h-9 w-full items-center justify-center rounded-full",
                        )}
                      >
                        Open chat
                      </Link>
                    ) : (
                      <Button className="w-full rounded-full" disabled>
                        Open chat
                      </Button>
                    )
                  ) : match.myStatus === "pending" ? (
                    <div className="flex gap-2">
                      <Button
                        className="flex-1 rounded-full"
                        disabled={
                          match.expiresAt
                            ? isExpired(match.expiresAt)
                            : false
                        }
                        onClick={() => respond(match.id, "accept")}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="secondary"
                        className="flex-1 rounded-full"
                        onClick={() => respond(match.id, "decline")}
                      >
                        Decline
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Waiting for them ({match.theirStatus})…
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.li>
          ))}
        </ul>
      )}
    </AppShellWithNav>
  );
}