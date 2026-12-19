"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import { peerDisplayLabel } from "@/lib/peer-label";
import { cn } from "@/lib/utils";

export type ChatConnectionListItem = {
  id: string;
  peer?: { display_name: string; avatar_url?: string | null };
  track?: {
    id?: string | null;
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
  lastMessage?: { body: string; created_at: string } | null;
};

export function ChatConnectionCard({ connection: c }: { connection: ChatConnectionListItem }) {
  const name = c.peer?.display_name ?? peerDisplayLabel(null);
  const preview = c.lastMessage?.body?.trim();

  return (
    <div className="border-b border-[var(--hairline)] last:border-0">
      <Link
        href={`/chat/${c.id}`}
        className={cn(
          "flex items-center gap-3 px-4 py-3.5 transition-colors duration-150 ease-out",
          "hover:bg-[var(--surface-raised)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--sync-core)]",
        )}
      >
        <Avatar className="size-11 shrink-0 border border-[var(--hairline)]">
          <AvatarImage src={c.peer?.avatar_url ?? undefined} />
          <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <span className="block truncate text-sync-label-ui font-semibold text-[var(--text-primary)]">
            {name}
          </span>
          {preview ? (
            <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
              {preview}
            </span>
          ) : c.track?.name ? (
            <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
              {c.track.name}
              {c.track.artist ? ` · ${c.track.artist}` : null}
            </span>
          ) : (
            <span className="mt-0.5 block text-xs text-[var(--text-muted)]">Tap to open thread</span>
          )}
          {c.track?.id ? (
            <SpotifyTrackAttribution trackId={c.track.id} className="mt-1.5" />
          ) : null}
        </div>
        {c.track?.art ? (
          <AlbumArtSquare src={c.track.art} sizeClass="size-10" />
        ) : null}
      </Link>
    </div>
  );
}