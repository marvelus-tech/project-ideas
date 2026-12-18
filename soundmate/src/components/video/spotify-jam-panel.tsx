"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Copy, ExternalLink, Music2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  SPOTIFY_JAM_STEPS,
  spotifyJamHowToCopyText,
  spotifyTrackDeepLink,
  spotifyTrackWebUrl,
} from "@/lib/spotify-jam";
import { cn } from "@/lib/utils";

export type SpotifyJamTrack = {
  id: string;
  name: string | null;
  artist: string | null;
  art: string | null;
};

export function SpotifyJamPanel({
  track,
  className,
}: {
  track: SpotifyJamTrack | null;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(true);
  const webUrl = track ? spotifyTrackWebUrl(track.id) : null;
  const deepLink = track ? spotifyTrackDeepLink(track.id) : null;

  const copyHowTo = useCallback(async () => {
    const text = spotifyJamHowToCopyText(track?.name ?? null);
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Jam steps copied");
    } catch {
      toast.error("Could not copy");
    }
  }, [track?.name]);

  return (
    <section
      className={cn(
        "border-t border-white/10 bg-background/95 backdrop-blur-xl",
        className,
      )}
    >
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--brand)]">
          <Music2 className="size-4 shrink-0" aria-hidden />
          Listen together in Spotify
        </span>
        <span className="text-xs text-muted-foreground">
          {expanded ? "Hide" : "Show"}
        </span>
      </button>
      {expanded ? (
        <div className="space-y-3 px-4 pb-4">
          <p className="text-xs text-muted-foreground">
            Jam runs in the Spotify app. Syncdify does not play music in the
            browser.
          </p>
          {track ? (
            <div className="flex items-center gap-3 border border-white/10 bg-white/[0.03] p-3">
              {track.art ? (
                <div className="relative size-12 shrink-0 overflow-hidden ring-1 ring-white/10">
                  <Image
                    src={track.art}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {track.name ?? "Shared track"}
                </p>
                {track.artist ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {track.artist}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
          <ol className="list-decimal space-y-1.5 pl-4 text-xs text-muted-foreground">
            {SPOTIFY_JAM_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 sm:flex-row">
            {webUrl ? (
              <a
                href={webUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "inline-flex h-11 flex-1 rounded-full bg-[var(--brand)] text-black hover:bg-[var(--brand)]/90",
                )}
              >
                <ExternalLink className="size-4" />
                Open in Spotify
              </a>
            ) : null}
            {deepLink ? (
              <a
                href={deepLink}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "inline-flex h-11 flex-1 items-center justify-center rounded-full border-white/15",
                )}
              >
                Open Spotify app
              </a>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              className="h-11 rounded-full"
              onClick={() => void copyHowTo()}
            >
              <Copy className="size-4" />
              Copy Jam steps
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}