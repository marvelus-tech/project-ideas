"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MatchCountdown } from "@/components/match-countdown";
import { isExpired } from "@/lib/match-expiry";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { peerDisplayLabel, peerShortLabel } from "@/lib/peer-label";
import { PeerCountryLine, type PeerCountryUi } from "@/components/peer-country-line";
import { cn } from "@/lib/utils";

export type MatchCardData = {
  id: string;
  track: {
    id: string;
    name: string;
    artist: string;
    art: string | null;
  };
  myStatus: string;
  theirStatus: string;
  status: string;
  connectionId?: string | null;
  peer: {
    display_name?: string | null;
    avatar_url?: string | null;
    country?: PeerCountryUi | null;
  };
  expiresAt?: string | null;
};

export function MatchCard({
  match,
  onRespond,
}: {
  match: MatchCardData;
  onRespond: (id: string, action: "accept" | "decline") => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [timerExpired, setTimerExpired] = useState(
    match.expiresAt ? isExpired(match.expiresAt) : false,
  );
  const onTimerExpire = useCallback(() => setTimerExpired(true), []);
  const trackId = normalizeSpotifyTrackId(match.track.id);
  const peerName = peerDisplayLabel(match.peer.display_name);
  const peerShort = peerShortLabel(match.peer.display_name);
  const incomingConnectRequest =
    match.status !== "connected" &&
    match.myStatus === "pending" &&
    match.theirStatus === "accepted" &&
    !timerExpired;
  const embedSrc = trackId
    ? `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`
    : null;
  const spotifyHref = trackId
    ? `https://open.spotify.com/track/${trackId}`
    : null;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl",
        incomingConnectRequest &&
          "ring-1 ring-[var(--brand)]/35 shadow-[0_0_24px_-8px_color-mix(in_oklch,var(--brand)_35%,transparent)]",
      )}
    >
      {incomingConnectRequest ? (
        <motion.div
          role="status"
          aria-live="polite"
          className="border-b border-[var(--brand)]/20 bg-[color-mix(in_oklch,var(--brand)_14%,transparent)] px-4 py-2.5 text-center text-sm font-medium text-[var(--brand)]"
          initial={{ opacity: 0.88 }}
          animate={{ opacity: [0.88, 1, 0.94, 1] }}
          transition={{ duration: 1.4, ease: "easeOut", times: [0, 0.35, 0.7, 1] }}
        >
          {peerShort} wants to connect
        </motion.div>
      ) : null}
      <div
        className={cn(
          "sync-panel overflow-hidden rounded-lg",
          incomingConnectRequest && "rounded-none border-0 border-t-0",
        )}
      >
      <div className="space-y-4 p-4">
        <button
          type="button"
          className="flex w-full gap-3 text-left"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-[var(--hairline)]">
            {match.track.art ? (
              <Image
                src={match.track.art}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{match.track.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {match.track.artist}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Same listen as{" "}
              <span className="font-medium text-foreground">{peerName}</span>
            </p>
            <PeerCountryLine country={match.peer.country} className="mt-0.5" />
          </div>
          <ChevronDown
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180",
            )}
            aria-hidden
          />
        </button>

        <div className="flex items-center gap-2">
          <Avatar className="size-8 border border-[var(--hairline)]">
            <AvatarImage src={match.peer.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs">
              {peerName.slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <span className="text-sm font-medium">{peerName}</span>
            {expanded ? (
              <PeerCountryLine
                country={match.peer.country}
                className="mt-0.5"
              />
            ) : null}
          </div>
        </div>

        {match.status === "pending" && match.expiresAt && !timerExpired ? (
          <MatchCountdown
            expiresAt={match.expiresAt}
            onExpire={onTimerExpire}
          />
        ) : null}
        {match.status === "pending" && timerExpired ? (
          <p className="text-xs font-medium text-muted-foreground">
            Connect window expired
          </p>
        ) : null}

        <AnimatePresence initial={false}>
          {expanded && embedSrc ? (
            <motion.div
              key="embed"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="overflow-hidden rounded-lg border border-[var(--hairline)]">
                <iframe
                  title={`Spotify preview: ${match.track.name}`}
                  src={embedSrc}
                  width="100%"
                  height={152}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  className="block border-0 bg-black"
                />
              </div>
              {spotifyHref ? (
                <a
                  href={spotifyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sync-link-underline mt-2 inline-flex items-center gap-1.5 text-sync-label-ui text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Open in Spotify
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {match.status === "connected" ? (
          match.connectionId ? (
            <Link href={`/chat/${match.connectionId}`} className="sync-cta-filled w-full">
              Open chat
            </Link>
          ) : (
            <button type="button" className="sync-cta-filled w-full opacity-50" disabled>
              Open chat
            </button>
          )
        ) : match.myStatus === "accepted" && match.theirStatus !== "accepted" ? (
          <p className="border border-[var(--hairline)] bg-[var(--surface-raised)] px-3 py-2.5 text-center text-xs text-[var(--text-secondary)]">
            Waiting for {peerName} to tap Connect.
          </p>
        ) : match.myStatus === "pending" && !timerExpired ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                className="sync-cta-filled flex-1 min-w-0"
                disabled={match.expiresAt ? isExpired(match.expiresAt) : false}
                onClick={() => onRespond(match.id, "accept")}
              >
                Connect
              </button>
              <button
                type="button"
                className="sync-cta-ghost flex-1 min-w-0 justify-center"
                onClick={() => onRespond(match.id, "decline")}
              >
                Not now
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Waiting for {peerName} to respond…
          </p>
        )}
      </div>
    </div>
    </div>
  );
}