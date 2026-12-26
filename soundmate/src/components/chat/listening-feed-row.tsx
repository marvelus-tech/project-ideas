"use client";

import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import { formatMessageTimestamp } from "@/lib/chat-time";
import type { ListeningFeedItem } from "@/lib/listening-feed";
import { formatRelativeAge } from "@/lib/listening-feed";
import type { TrackReactionKind } from "@/lib/track-reactions";
import { TrackReactionPills } from "@/components/chat/track-reaction-pills";
import { cn } from "@/lib/utils";

export function ListeningFeedRow({
  item,
  onMention,
  connectionId,
  reactionsEnabled,
  reactionsDegraded,
  myReactions,
  onPutMeOn,
  className,
}: {
  item: ListeningFeedItem;
  onMention: (item: ListeningFeedItem) => void;
  connectionId?: string;
  reactionsEnabled?: boolean;
  reactionsDegraded?: boolean;
  myReactions?: Set<TrackReactionKind>;
  onPutMeOn?: (prefill: string) => void;
  className?: string;
}) {
  const title = item.trackName ?? "Unknown track";
  const artist = item.artistName ?? "Unknown artist";
  const timeLabel = `${formatMessageTimestamp(item.lastSeenAt)} · ${formatRelativeAge(item.lastSeenAt)}`;

  return (
    <article
      className={cn(
        "rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] p-3",
        className,
      )}
    >
      <div className="flex gap-3">
        <a
          href={item.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
          aria-label={`Open ${title} on Spotify`}
        >
          <AlbumArtSquare
            src={item.albumArtUrl}
            alt=""
            sizeClass="size-12"
          />
        </a>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className="truncate text-sm font-semibold text-[var(--text-primary)]"
              title={title}
            >
              {title}
            </h3>
            {item.sharedMatch ? (
              <Badge className="border-0 bg-[var(--sync-core)]/20 text-[10px] text-[var(--sync-core)]">
                Matched on
              </Badge>
            ) : null}
            {item.viewerAlsoPlayed ? (
              <Badge
                variant="secondary"
                className="text-[10px] text-[var(--text-secondary)]"
              >
                You played this too
              </Badge>
            ) : null}
            {item.playCount > 1 ? (
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                ×{item.playCount}
              </span>
            ) : null}
            <span className="ml-auto shrink-0 text-xs text-[var(--text-muted)]">
              {timeLabel}
            </span>
          </div>
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {artist}
          </p>
          <SpotifyTrackAttribution
            trackId={item.trackId}
            className="mt-2"
          />
          {connectionId && onPutMeOn ? (
            <TrackReactionPills
              connectionId={connectionId}
              trackId={item.trackId}
              trackName={item.trackName}
              artistName={item.artistName}
              activeReactions={myReactions ?? new Set()}
              reactionsEnabled={reactionsEnabled ?? false}
              degraded={reactionsDegraded}
              onPutMeOn={onPutMeOn}
            />
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 h-8 gap-1.5 rounded-full border-[var(--hairline)] bg-transparent text-xs"
            onClick={() => onMention(item)}
          >
            <MessageCircle className="size-3.5" aria-hidden />
            Mention in chat
          </Button>
        </div>
      </div>
    </article>
  );
}