"use client";

import Image from "next/image";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { OverlapWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import {
  EXAMPLE_TRACK_ART,
  exampleHeroMatch,
} from "@/lib/example-fixtures";
import {
  example24hStrip,
  examplePersonal24hSummary,
} from "@/lib/demo-example-data";
import { accentWashForArt } from "@/lib/album-art-accent";

export function MatchesSidebar({ demo }: { demo?: boolean }) {
  if (!demo) {
    return (
      <aside className="hidden lg:flex lg:flex-col lg:gap-4" aria-label="Listening context">
        <SyncSurface className="p-5">
          <p className="text-sync-meta">Connect Spotify to see your listening context here.</p>
        </SyncSurface>
      </aside>
    );
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:gap-4" aria-label="Example listening context">
      <SidebarPanel title="Now playing" example>
        <div className="mt-3 flex gap-3">
          <Image
            src={EXAMPLE_TRACK_ART.glasshouse}
            alt=""
            width={72}
            height={72}
            className="size-[72px] rounded-md shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)]"
          />
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--sync-signal)]">
              <EqBars />
              Listening now
            </p>
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {exampleHeroMatch.track.title}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              {exampleHeroMatch.track.artist}
            </p>
          </div>
        </div>
      </SidebarPanel>

      <SidebarPanel title="Your last 24 hours" example accent={accentWashForArt(EXAMPLE_TRACK_ART.glasshouse)}>
        <div className="mt-3 rounded-[14px] bg-[color-mix(in_oklch,black_45%,transparent)] p-3 shadow-[inset_0_0_0_1px_var(--hairline)]">
          <OverlapWaveform compact height={72} width={300} />
        </div>
        <div className="mt-3 flex gap-2">
          {example24hStrip.map((t) => (
            <div key={t.title} className="min-w-0 flex-1">
              <Image
                src={t.art}
                alt=""
                width={64}
                height={64}
                className="aspect-square w-full rounded-md"
              />
              <p className="mt-1 truncate text-[11px]">{t.title}</p>
              <p className="text-[10px] text-[var(--text-muted)]">{t.plays} plays</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          {examplePersonal24hSummary.pulse.totalTracks} tracks ·{" "}
          {examplePersonal24hSummary.pulse.uniqueArtists} artists
        </p>
      </SidebarPanel>

      <SidebarPanel
        title="Why you matched"
        example
        kicker="Icebreaker"
        accent={accentWashForArt(EXAMPLE_TRACK_ART.midnight)}
      >
        <IcebreakerBody />
      </SidebarPanel>
    </aside>
  );
}

function SidebarPanel({
  title,
  example,
  kicker,
  accent,
  children,
}: {
  title: string;
  example?: boolean;
  kicker?: string;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <SyncSurface accentWash={accent} className="p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          {kicker ? <p className="text-sync-meta mb-0.5">{kicker}</p> : null}
          <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">{title}</h3>
        </div>
        {example ? <ExampleBadge className="shrink-0 whitespace-nowrap" /> : null}
      </div>
      {children}
    </SyncSurface>
  );
}

function EqBars() {
  return (
    <span className="inline-flex h-3 items-end gap-0.5" aria-hidden>
      {[0.4, 0.85, 0.55, 1].map((h, i) => (
        <span
          key={i}
          className="w-0.5 rounded-sm bg-[var(--sync-signal)]"
          style={{ height: `${h * 100}%` }}
        />
      ))}
    </span>
  );
}

function IcebreakerBody() {
  return (
    <>
      <div className="mt-3 flex gap-3">
        <Image
          src={EXAMPLE_TRACK_ART.midnight}
          alt=""
          width={48}
          height={48}
          className="size-12 rounded-md"
        />
        <div className="min-w-0">
          <p className="text-sm font-medium">You both played Midnight Drive</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Example liner note: the outro was a single take — no fades, just room
            noise and a held note.
          </p>
        </div>
      </div>
      <button type="button" className="sync-cta-ghost mt-4 h-10 w-full justify-center text-sm">
        Use as opener
      </button>
    </>
  );
}