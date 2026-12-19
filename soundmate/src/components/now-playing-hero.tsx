"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Music2, Radio } from "lucide-react";
import type { TrackView } from "@/components/now-playing-card";

export function NowPlayingHero({
  track,
  playing,
}: {
  track: TrackView | null;
  playing?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (!track?.name) {
    return (
      <section className="sync-panel rounded-lg px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)]">
            <Music2 className="size-8 text-[var(--text-muted)]" aria-hidden />
          </div>
          <div className="min-w-0">
            <p className="text-sync-label-tech text-[var(--text-muted)]">Signal</p>
            <p className="text-sync-title mt-1">Nothing playing</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Start a track in Spotify. We pick it up while you use the app.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="sync-panel overflow-hidden rounded-lg">
      <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-end sm:gap-6 sm:p-5">
        <motion.div
          className="relative mx-auto size-40 shrink-0 overflow-hidden rounded-lg border border-[var(--hairline)] sm:mx-0 sm:size-44"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {track.art ? (
            <Image
              src={track.art}
              alt=""
              fill
              className="object-cover"
              sizes="176px"
              priority
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[var(--surface-raised)]">
              <Music2 className="size-12 text-[var(--text-muted)]" />
            </div>
          )}
        </motion.div>

        <hgroup className="min-w-0 flex-1 text-center sm:text-left">
          <div className="mb-2 inline-flex items-center gap-1.5 text-sync-label-tech text-[var(--text-muted)]">
            {playing ? (
              <>
                <Radio className="size-3 text-[var(--sync-core)]" aria-hidden />
                <span className="text-[var(--sync-core)]">Listening now</span>
              </>
            ) : (
              <span>Recent on Spotify</span>
            )}
          </div>
          <h2 className="text-balance text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
            {track.name}
          </h2>
          <p className="mt-2 truncate text-base text-[var(--text-secondary)]">{track.artist}</p>
        </hgroup>
      </div>
    </section>
  );
}