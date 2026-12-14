"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MatchCountdown } from "@/components/match-countdown";
import { isExpired } from "@/lib/match-expiry";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { peerDisplayLabel } from "@/lib/peer-label";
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
  peer: { display_name?: string | null; avatar_url?: string | null };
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
  const embedSrc = trackId
    ? `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`
    : null;
  const spotifyHref = trackId
    ? `https://open.spotify.com/track/${trackId}`
    : null;

  return (
    <Card className="glass-panel overflow-hidden border-white/10 bg-transparent">
      <CardContent className="space-y-4 p-4">
        <button
          type="button"
          className="flex w-full gap-3 text-left"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10">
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
          <Avatar className="size-8 ring-1 ring-white/10">
            <AvatarImage src={match.peer.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs">
              {peerName.slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{peerName}</span>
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
              <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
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
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "mt-2 inline-flex h-8 gap-1.5 px-2 text-xs text-muted-foreground",
                  )}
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
            <Link
              href={`/chat/${match.connectionId}`}
              className={cn(
                buttonVariants(),
                "inline-flex h-9 w-full items-center justify-center rounded-full",
              )}
            >
              Open chat
            </Link>
          ) : (
            <Button className="w-full rounded-full" disabled>
              Open chat
            </Button>
          )
        ) : match.myStatus === "accepted" && match.theirStatus !== "accepted" ? (
          <p className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-center text-xs text-muted-foreground">
            You connected. Waiting for {peerName} to tap Connect.
          </p>
        ) : match.myStatus === "pending" && !timerExpired ? (
          <div className="space-y-2">
            {match.theirStatus === "accepted" ? (
              <p className="text-center text-xs font-medium text-[var(--brand)]">
                {peerName} wants to connect
              </p>
            ) : null}
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-full"
                disabled={
                  match.expiresAt ? isExpired(match.expiresAt) : false
                }
                onClick={() => onRespond(match.id, "accept")}
              >
                Connect
              </Button>
              <Button
                variant="secondary"
                className="flex-1 rounded-full"
                onClick={() => onRespond(match.id, "decline")}
              >
                Not now
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Waiting for {peerName} to respond…
          </p>
        )}
      </CardContent>
    </Card>
  );
}