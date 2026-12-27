"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MatchCountdown } from "@/components/match-countdown";
import type { MatchCardData } from "@/components/match-card";
import { MiniWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { SpotifyTrackAttribution } from "@/components/spotify/spotify-ui";
import { accentWashForArt } from "@/lib/album-art-accent";
import { isExpired } from "@/lib/match-expiry";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { peerDisplayLabel, peerShortLabel } from "@/lib/peer-label";
import { PeerCountryLine } from "@/components/peer-country-line";
import { cn } from "@/lib/utils";

export function OverlapMatchCard({
  match,
  onRespond,
  featured,
}: {
  match: MatchCardData;
  onRespond: (id: string, action: "accept" | "decline") => void;
  featured?: boolean;
}) {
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
  const wash = accentWashForArt(match.track.art);
  const artPx = featured || incomingConnectRequest ? 112 : 76;

  const waveReason = incomingConnectRequest
    ? "Same song, both on repeat tonight"
    : "Same listen — overlap in your recent plays";

  return (
    <SyncSurface
      accentWash={wash}
      className={cn(
        incomingConnectRequest &&
          "shadow-[0_0_0_1px_color-mix(in_srgb,var(--sync-signal)_28%,transparent)]",
      )}
    >
      {incomingConnectRequest ? (
        <div className="flex items-center gap-2 border-b border-[color-mix(in_srgb,var(--sync-signal)_14%,transparent)] bg-[color-mix(in_srgb,var(--sync-signal)_12%,transparent)] px-5 py-2.5 text-sm font-semibold text-[#D6FF8A]">
          <MiniWaveform className="h-[14px] w-10 shrink-0" color="#D6FF8A" />
          {peerShort} wants to connect with you
        </div>
      ) : null}

      <div
        className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[auto_1fr_auto]"
      >
        <div className="flex justify-center md:block">
          {match.track.art ? (
            <Image
              src={match.track.art}
              alt=""
              width={artPx}
              height={artPx}
              className={cn(
                "rounded-lg shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8),0_0_0_1px_color-mix(in_oklch,white_8%,transparent)]",
                artPx === 112 ? "size-28" : "size-[76px]",
              )}
            />
          ) : (
            <div
              className={cn(
                "rounded-lg bg-[var(--surface-raised)]",
                artPx === 112 ? "size-28" : "size-[76px]",
              )}
            />
          )}
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Avatar className="size-7 border border-[var(--hairline)]">
              <AvatarImage src={match.peer.avatar_url ?? undefined} />
              <AvatarFallback className="text-[10px]">
                {peerName.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-[var(--text-primary)]">{peerName}</span>
            <PeerCountryLine country={match.peer.country} />
          </div>
          <p className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight sm:text-2xl">
            {match.track.name}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">{match.track.artist}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <MiniWaveform className="h-[14px] w-12 shrink-0" />
            <p className="text-sm text-[var(--cream)]">
              <span className="font-semibold text-[#D6FF8A]">{waveReason}</span>
            </p>
          </div>
          {trackId ? (
            <SpotifyTrackAttribution trackId={trackId} className="mt-2" />
          ) : null}
          {match.status === "pending" && match.expiresAt && !timerExpired ? (
            <MatchCountdown expiresAt={match.expiresAt} onExpire={onTimerExpire} />
          ) : null}
          {match.status === "pending" && timerExpired ? (
            <p className="mt-2 text-xs text-[var(--text-muted)]">Connect window expired</p>
          ) : null}
        </div>

        <div className="flex flex-col justify-center gap-2 md:items-end">
          <MatchActions
            match={match}
            peerName={peerName}
            timerExpired={timerExpired}
            onRespond={onRespond}
          />
        </div>
      </div>
    </SyncSurface>
  );
}

function MatchActions({
  match,
  peerName,
  timerExpired,
  onRespond,
}: {
  match: MatchCardData;
  peerName: string;
  timerExpired: boolean;
  onRespond: (id: string, action: "accept" | "decline") => void;
}) {
  if (match.status === "connected" && match.connectionId) {
    return (
      <Link
        href={`/chat/${match.connectionId}`}
        className="sync-cta-filled sync-cta-filled--signal h-11 w-full min-w-[9rem] justify-center md:w-[9.5rem]"
      >
        Open chat
      </Link>
    );
  }
  if (match.myStatus === "accepted" && match.theirStatus !== "accepted") {
    return (
      <p className="max-w-[9.5rem] text-center text-xs text-[var(--text-secondary)]">
        Waiting for {peerName} to tap Connect.
      </p>
    );
  }
  if (match.myStatus === "pending" && !timerExpired) {
    return (
      <div className="flex w-full min-w-[9rem] flex-col gap-2 md:w-[9.5rem]">
        <button
          type="button"
          className="sync-cta-filled sync-cta-filled--signal h-11 w-full"
          disabled={match.expiresAt ? isExpired(match.expiresAt) : false}
          onClick={() => onRespond(match.id, "accept")}
        >
          Connect
        </button>
        <button
          type="button"
          className="sync-cta-ghost h-10 w-full justify-center text-sm"
          onClick={() => onRespond(match.id, "decline")}
        >
          {match.theirStatus === "accepted" ? "Not now" : "Pass"}
        </button>
      </div>
    );
  }
  return (
    <p className="text-xs text-[var(--text-muted)]">Waiting for {peerName}…</p>
  );
}