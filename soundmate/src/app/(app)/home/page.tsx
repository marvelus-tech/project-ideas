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

export default function HomePage() {
  const {
    matchingEnabled,
    setMatchingEnabled,
    track,
    playing,
    playbackLoading,
  } = useAppSession();

  return (
    <AppShellWithNav title="Now playing" meta="Background sync">
      <TrackFeedbackTags trackId={track?.id} trackName={track?.name} />
      <div className="space-y-8">
        <NowPlayingHero track={track} playing={playing} />

        <LinerNotesSection trackId={track?.id} trackName={track?.name} />

        <Personal24hCard />

        <section aria-labelledby="matching-heading">
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 id="matching-heading" className="text-sync-title">
              Matching
            </h2>
            <span className="text-sync-label-tech text-[var(--text-muted)]">Background</span>
          </div>
          <div className="sync-panel rounded-lg px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-1 gap-4">
                <span className="font-mono text-sync-label-tech text-[var(--text-secondary)] tabular-nums">
                  01
                </span>
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="matching" className="text-sync-label-ui text-[var(--text-primary)]">
                    Background sync
                  </Label>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    We sync in open tabs and about every five minutes in the background while
                    matching is on. Suggestions wait on Matches for up to 72 hours from overlap.
                  </p>
                </div>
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

        {playbackLoading ? (
          <p className="text-sync-label-tech text-[var(--text-muted)]">Syncing playback</p>
        ) : null}

        <Link href="/matches" className="sync-cta-ghost w-full justify-center text-center">
          <span>View match suggestions</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
    </AppShellWithNav>
  );
}