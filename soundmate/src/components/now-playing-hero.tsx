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
      <section className="relative -mx-4 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
        <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <motion.div
            className="flex size-20 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10"
            animate={reduceMotion ? undefined : { scale: [1, 1.03, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Music2 className="size-9 text-muted-foreground" />
          </motion.div>
          <div>
            <p className="text-sm font-medium">Nothing playing</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Start a track in Spotify. We will pick it up while you are in the
              app.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative -mx-4 overflow-hidden rounded-3xl shadow-2xl shadow-black/40 ring-1 ring-white/10">
      {track.art ? (
        <>
          <Image
            src={track.art}
            alt=""
            fill
            className="object-cover scale-110 blur-3xl brightness-[0.45] saturate-150"
            sizes="100vw"
            priority
            unoptimized
          />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand)]/20 via-background to-background" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-transparent" />

      <div className="relative flex flex-col items-center px-6 pb-8 pt-10">
        <motion.div
          className="relative size-52 shrink-0 overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:size-56"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          {playing && !reduceMotion ? (
            <motion.span
              className="absolute -inset-3 rounded-[1.35rem] bg-[var(--brand)]/25 blur-xl"
              animate={{ opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden
            />
          ) : null}
          {track.art ? (
            <Image
              src={track.art}
              alt=""
              fill
              className="relative object-cover"
              sizes="224px"
              priority
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-white/5">
              <Music2 className="size-14 text-muted-foreground" />
            </div>
          )}
        </motion.div>

        <motion.div
          className="mt-8 w-full text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] backdrop-blur-md">
            {playing ? (
              <>
                <Radio className="size-3 text-[var(--brand)]" aria-hidden />
                <span className="text-[var(--brand)]">Listening now</span>
              </>
            ) : (
              <span className="text-muted-foreground">Recent on Spotify</span>
            )}
          </div>
          <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-[1.65rem]">
            {track.name}
          </h2>
          <p className="mt-2 truncate text-base text-muted-foreground">
            {track.artist}
          </p>
        </motion.div>
      </div>
    </section>
  );
}