"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { OverlapWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { exampleHeroMatch } from "@/lib/example-fixtures";
import { cn } from "@/lib/utils";

const wash =
  "radial-gradient(420px 300px at 22% 30%, rgba(150,70,210,0.28), transparent 70%), radial-gradient(420px 300px at 80% 30%, rgba(90,200,230,0.16), transparent 70%)";

export function ExampleMatchHeroCard({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const m = exampleHeroMatch;

  return (
    <motion.div
      className={cn("w-full max-w-[520px]", className)}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
    >
      <SyncSurface accentWash={wash}>
        <div className="flex items-center justify-between gap-3 px-6 pt-5">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--cream)]">
            {m.headline}
          </p>
          <ExampleBadge className="shrink-0 normal-case tracking-wide">
            Example match
          </ExampleBadge>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-4 pt-4 sm:px-6">
          <PersonColumn
            initial={m.you.initial}
            name={m.you.name}
            city={m.you.city}
            playedAt={m.you.playedAt}
            art={m.track.art}
            title={m.track.title}
            artist={m.track.artist}
            avatarClass="bg-gradient-to-b from-[#C8FF6A] to-[#3FAE4A] text-[#07140A]"
          />
          <div className="flex flex-col items-center justify-center self-stretch pt-12">
            <OverlapBridge />
          </div>
          <PersonColumn
            initial={m.someone.initial}
            name={m.someone.name}
            city={m.someone.city}
            playedAt={m.someone.playedAt}
            art={m.track.art}
            title={m.track.title}
            artist={m.track.artist}
            avatarClass="bg-gradient-to-b from-[#F1EBD8] to-[#BDB7A4] text-[#1a1a16]"
          />
        </div>

        <div className="mx-4 mt-4 rounded-[18px] bg-[color-mix(in_oklch,black_55%,transparent)] p-4 shadow-[inset_0_0_0_1px_var(--hairline)] sm:mx-6">
          <OverlapWaveform showLabels compact height={100} width={480} />
        </div>

        <motion.div
          className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduceMotion ? 0 : 0.35, duration: 0.4 }}
        >
          <p className="text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {m.summary}
            </span>{" "}
            {m.detail}
          </p>
          <div className="flex flex-wrap gap-2">
            {m.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full bg-[color-mix(in_oklch,var(--cream)_5%,transparent)] px-2.5 py-1.5 text-xs text-[var(--cream)] shadow-[inset_0_0_0_1px_var(--hairline)]"
              >
                {chip}
              </span>
            ))}
          </div>
        </motion.div>
      </SyncSurface>
    </motion.div>
  );
}

function PersonColumn({
  initial,
  name,
  city,
  playedAt,
  art,
  title,
  artist,
  avatarClass,
}: {
  initial: string;
  name: string;
  city: string;
  playedAt: string;
  art: string;
  title: string;
  artist: string;
  avatarClass: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-full text-sm font-bold",
            avatarClass,
          )}
        >
          {initial}
        </span>
        <div className="text-left">
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-xs text-[var(--text-muted)]">{city}</p>
        </div>
      </div>
      <div className="relative">
        <Image
          src={art}
          alt=""
          width={196}
          height={196}
          className="size-[min(42vw,196px)] rounded-lg shadow-[0_18px_40px_-14px_rgba(0,0,0,0.8),0_0_0_1px_color-mix(in_oklch,white_8%,transparent)]"
        />
      </div>
      <div className="mt-3 min-w-0">
        <p className="font-[family-name:var(--font-display)] text-base font-semibold sm:text-lg">
          {title}
        </p>
        <p className="text-sm text-[var(--text-secondary)]">{artist}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{playedAt}</p>
      </div>
    </div>
  );
}

function BridgeIcon() {
  return (
    <motion.div
      className="relative flex size-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_50%_40%,#1d2a16,#0c100b)] shadow-[0_0_0_1px_color-mix(in_srgb,var(--sync-signal)_45%,transparent),0_0_40px_color-mix(in_srgb,var(--sync-signal)_35%,transparent)]"
      aria-hidden
    >
      <svg width="30" height="30" viewBox="0 0 30 30" className="text-[var(--sync-signal)]">
        <path
          d="M4 15h3l2-6 3 12 3-9 3 6 2-3h6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}

function OverlapBridge() {
  return (
    <div className="relative flex flex-col items-center">
      <span className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-[140%] bg-gradient-to-r from-transparent to-[color-mix(in_srgb,var(--sync-signal)_70%,transparent)]" />
      <BridgeIcon />
      <span className="absolute left-1/2 top-1/2 h-px w-6 translate-x-[40%] scale-x-[-1] bg-gradient-to-r from-transparent to-[color-mix(in_srgb,var(--sync-signal)_70%,transparent)]" />
    </div>
  );
}