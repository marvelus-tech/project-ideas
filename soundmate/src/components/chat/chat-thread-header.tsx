"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, MoreVertical, Video } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EndConnectionDialog } from "@/components/chat/end-connection-dialog";
import {
  PeerCountryLine,
  type PeerCountryUi,
} from "@/components/peer-country-line";
import { cn } from "@/lib/utils";

export type ChatThreadMeta = {
  peer: {
    display_name: string;
    avatar_url?: string | null;
    country?: PeerCountryUi | null;
  };
  track?: {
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
}: {
  meta: ChatThreadMeta | null;
  connectionId: string;
  ending?: boolean;
  onEndConnection: () => Promise<boolean>;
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
      <header className="app-chrome-top sticky top-0 z-20 shrink-0 px-3 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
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
        <div className="mt-2 flex items-center gap-3">
          <Avatar className="size-10 shrink-0 border border-[var(--hairline)]">
            <AvatarImage src={meta?.peer.avatar_url ?? undefined} />
            <AvatarFallback>{peerName.slice(0, 1).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold">{peerName}</h1>
            <p className={cn("truncate text-xs text-muted-foreground")}>
              {listenLine}
            </p>
            <PeerCountryLine country={meta?.peer.country} className="mt-0.5" />
          </div>
          {meta?.track?.art ? (
            <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-[var(--hairline)]">
              <Image
                src={meta.track.art}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            </div>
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