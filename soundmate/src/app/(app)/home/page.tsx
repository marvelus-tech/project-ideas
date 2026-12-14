"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppShellWithNav } from "@/components/app-shell";
import { NowPlayingCard } from "@/components/now-playing-card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { usePlaybackPoll } from "@/hooks/use-playback-poll";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [matching, setMatching] = useState(true);
  const { track, playing, loading, refresh } = usePlaybackPoll(matching);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) setMatching(data.profile.matchingEnabled);
      })
      .catch(() => undefined);
  }, []);

  async function onToggle(checked: boolean) {
    setMatching(checked);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchingEnabled: checked }),
    });
    if (checked) refresh();
  }

  return (
    <AppShellWithNav title="Now playing">
      <div className="space-y-6">
        <NowPlayingCard track={track} playing={playing} />

        <motion.div
          className="glass-panel flex items-center justify-between rounded-2xl px-4 py-4"
          layout
        >
          <div>
            <Label htmlFor="matching" className="text-base font-medium">
              Matching
            </Label>
            <p className="text-xs text-muted-foreground">
              Optional: polls Spotify every 20s to refresh your listen. Matches
              also update on the Matches tab; you do not need Home open to see
              inbound suggestions.
            </p>
          </div>
          <Switch id="matching" checked={matching} onCheckedChange={onToggle} />
        </motion.div>

        {loading ? (
          <Badge variant="secondary" className="bg-white/5">
            Syncing playback
          </Badge>
        ) : null}

        <Link
          href="/matches"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "inline-flex h-9 w-full items-center justify-center rounded-full",
          )}
        >
          View match suggestions
        </Link>
      </div>
    </AppShellWithNav>
  );
}