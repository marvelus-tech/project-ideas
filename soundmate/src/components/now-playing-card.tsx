"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Music2 } from "lucide-react";

export type TrackView = {
  id?: string;
  name?: string | null;
  artist?: string | null;
  art?: string | null;
};

export function NowPlayingCard({
  track,
  playing,
  compact,
}: {
  track: TrackView | null;
  playing?: boolean;
  compact?: boolean;
}) {
  if (!track?.name) {
    return (
      <Card className="glass-panel border-white/10 bg-transparent">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-white/5">
            <Music2 className="size-8 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            Nothing playing on Spotify right now. Start a track and we will listen along.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-panel overflow-hidden border-white/10 bg-transparent">
      <CardContent className={compact ? "p-4" : "p-6"}>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-4"
        >
          <div className="relative size-24 shrink-0 overflow-hidden rounded-xl shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:size-28">
            {track.art ? (
              <Image
                src={track.art}
                alt=""
                fill
                className="object-cover"
                sizes="112px"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-white/5">
                <Music2 className="size-10 text-muted-foreground" />
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {playing ? (
              <span className="mb-1 text-[11px] font-medium uppercase tracking-widest text-[var(--brand)]">
                Live
              </span>
            ) : (
              <span className="mb-1 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                Recent
              </span>
            )}
            <h2 className="truncate text-lg font-semibold leading-tight">
              {track.name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">{track.artist}</p>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}