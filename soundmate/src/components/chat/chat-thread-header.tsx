"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, MoreVertical, Video } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EndConnectionDialog } from "@/components/chat/end-connection-dialog";
import {
  PeerCountryLine,
  type PeerCountryUi,
} from "@/components/peer-country-line";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";
import { cn } from "@/lib/utils";

export type ChatThreadMeta = {
  peer: {
    display_name: string;
    avatar_url?: string | null;
    country?: PeerCountryUi | null;
  };
  track?: {
    id?: string | null;
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
  active: boolean;
};

export function ChatThreadHeader({
  meta,
  connectionId,
  ending,
  onEndConnection,
  listeningFeedOpen,
  onOpenListeningFeed,
}: {
  meta: ChatThreadMeta | null;
  connectionId: string;
  ending?: boolean;
  onEndConnection: () => Promise<boolean>;
  listeningFeedOpen?: boolean;
  onOpenListeningFeed?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const peerName = meta?.peer.display_name ?? "Chat";
  const listenLine = meta?.track?.name
    ? `${meta.track.name}${meta.track.artist ? ` · ${meta.track.artist}` : ""}`
    : "Shared listening match";
  const canEnd = meta?.active !== false;

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [menuOpen]);

  return (
    <>
      <header className="app-chrome-top sticky top-0 z-20 shrink-0 border-b border-[var(--hairline)] bg-[color-mix(in_oklch,var(--surface-void)_90%,transparent)] px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            className="sync-link-underline flex shrink-0 items-center gap-0.5 py-1.5 pr-2 pl-0.5 text-sync-label-ui text-[var(--sync-core)]"
          >
            <ChevronLeft className="size-5" aria-hidden />
            Chats
          </Link>
          <div className="min-w-0 flex-1" />
          {canEnd ? (
            <Link
              href={`/chat/${connectionId}/video`}
              className={cn(
                "sync-cta-filled h-9 shrink-0 gap-1.5 px-3 py-0 text-xs",
              )}
            >
              <Video className="size-3.5" aria-hidden />
              Start video
            </Link>
          ) : null}
          {canEnd ? (
            <div className="relative" ref={menuRef}>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 rounded-full"
                aria-label="Chats options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
              >
                <MoreVertical className="size-4" />
              </Button>
              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-30 mt-1 w-48 rounded-lg border border-[var(--hairline)] bg-[var(--surface-panel)] py-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="w-full px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmOpen(true);
                    }}
                  >
                    End connection
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="mt-2 flex items-start gap-3">
          <button
            type="button"
            className={cn(
              "flex min-w-0 flex-1 items-start gap-3 rounded-lg text-left transition-colors",
              canEnd && onOpenListeningFeed
                ? "hover:bg-[var(--surface-raised)]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sync-core)]"
                : "cursor-default",
            )}
            aria-haspopup="dialog"
            aria-expanded={listeningFeedOpen ?? false}
            aria-label={`See what ${peerName} listened to in the past 24 hours`}
            disabled={!canEnd || !onOpenListeningFeed}
            onClick={() => onOpenListeningFeed?.()}
          >
            <Avatar className="size-10 shrink-0 border border-[var(--hairline)]">
              <AvatarImage src={meta?.peer.avatar_url ?? undefined} />
              <AvatarFallback>
                {peerName.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-base font-semibold">{peerName}</h1>
                {canEnd && onOpenListeningFeed ? (
                  <span className="text-xs text-[var(--sync-core)]">
                    Last 24h
                  </span>
                ) : null}
              </div>
            </div>
          </button>
          {meta?.track?.art ? (
            <AlbumArtSquare src={meta.track.art} sizeClass="size-10" />
          ) : null}
        </div>
        <div className="mt-1 pl-[52px]">
          <p className={cn("truncate text-xs text-muted-foreground")}>
            {listenLine}
          </p>
          <PeerCountryLine country={meta?.peer.country} className="mt-0.5" />
          {meta?.track?.id ? (
            <SpotifyTrackAttribution trackId={meta.track.id} className="mt-1" />
          ) : null}
        </div>
      </header>
      <EndConnectionDialog
        open={confirmOpen}
        peerName={peerName}
        ending={!!ending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          void (async () => {
            const ok = await onEndConnection();
            if (ok) setConfirmOpen(false);
          })();
        }}
      />
    </>
  );
}