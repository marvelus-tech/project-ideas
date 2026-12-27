"use client";

import { AppShellWithNav } from "@/components/app-shell";
import { useAppSession } from "@/components/app-session-provider";
import { TrackFeedbackTags } from "@/components/feedback/track-feedback-tags";
import { Personal24hCard } from "@/components/home/personal-24h-card";
import { LinerNotesSection } from "@/components/liner-notes/liner-notes-section";
import { NowPlayingHero } from "@/components/now-playing-hero";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { usePreviewDemo } from "@/hooks/use-preview-demo";
import { EXAMPLE_TRACK_ART } from "@/lib/example-fixtures";

export default function HomePage() {
  const {
    matchingEnabled,
    setMatchingEnabled,
    track,
    playing,
    playbackLoading,
  } = useAppSession();
  const { active: demoActive } = usePreviewDemo();

  const displayTrack =
    demoActive && !track?.name
      ? {
          id: "example-glasshouse",
          name: "Glasshouse",
          artist: "Mira Vale",
          art: EXAMPLE_TRACK_ART.glasshouse,
        }
      : track;
  const displayPlaying = demoActive && !track?.name ? true : playing;

  return (
    <AppShellWithNav title="Now playing">
      <div className="space-y-8">
        {demoActive && !track?.name ? (
          <div className="flex items-center justify-between gap-3">
            <ExampleBadge />
          </div>
        ) : null}
        <TrackFeedbackTags
          trackId={displayTrack?.id}
          trackName={displayTrack?.name ?? undefined}
        />
        <NowPlayingHero track={displayTrack} playing={displayPlaying} />

        <LinerNotesSection
          trackId={demoActive && !track?.name ? undefined : track?.id}
          trackName={displayTrack?.name ?? undefined}
        />

        <Personal24hCard />

        <section aria-labelledby="matching-heading">
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 id="matching-heading" className="text-sync-title">
              Matching
            </h2>
            <span className="text-sync-meta">Async matching</span>
          </div>
          <div className="sync-panel px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Label htmlFor="matching" className="text-sync-label-ui text-[var(--text-primary)]">
                  Background sync
                </Label>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  We sync playback while you use any tab. Pending matches appear on Matches when you
                  return; connect within 24h from overlap.
                </p>
              </div>
              <Switch
                id="matching"
                checked={matchingEnabled}
                onCheckedChange={(checked) => void setMatchingEnabled(checked)}
                className="data-checked:bg-[var(--sync-core)]"
              />
            </div>
          </div>
        </section>

        {playbackLoading && !demoActive ? (
          <p className="text-sync-meta animate-pulse">Syncing playback…</p>
        ) : null}

        <Link href="/matches" className="sync-cta-ghost w-full justify-center text-center">
          <span>View match suggestions</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
    </AppShellWithNav>
  );
}