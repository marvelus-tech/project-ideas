"use client";

import { motion } from "framer-motion";
import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { NowPlayingHero } from "@/components/now-playing-hero";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const {
    matchingEnabled,
    setMatchingEnabled,
    track,
    playing,
    playbackLoading,
  } = useAppSession();

  return (
    <AppShellWithNav title="Now playing">
      <div className="space-y-6">
        <NowPlayingHero track={track} playing={playing} />

        <motion.div
          className="glass-panel flex items-center justify-between rounded-2xl px-4 py-4"
          layout
        >
          <div>
            <Label htmlFor="matching" className="text-base font-medium">
              Matching
            </Label>
            <p className="text-xs text-muted-foreground">
              We sync playback while you use any tab. Pending matches appear on
              Matches when you come back; connect within 24h of your shared
              listen (countdown from overlap).
            </p>
          </div>
          <Switch
            id="matching"
            checked={matchingEnabled}
            onCheckedChange={(checked) => void setMatchingEnabled(checked)}
          />
        </motion.div>

        {playbackLoading ? (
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