import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { ingestListeningEvent } from "@/lib/matching";
import { applyIpCountryIfNeeded } from "@/lib/profile-country";
import { fetchPlaybackSnapshot } from "@/lib/spotify";
import { ensureAccessToken } from "@/lib/spotify-tokens";

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile, supabase } = auth;

  await applyIpCountryIfNeeded(supabase, profile, request.headers);

  if (!profile.matching_enabled) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: "matching_disabled",
    });
  }

  const accessToken = await ensureAccessToken(supabase, profile);
  if (!accessToken) {
    return NextResponse.json(
      { error: "Spotify not connected" },
      { status: 400 },
    );
  }

  const snapshot = await fetchPlaybackSnapshot(accessToken);
  if (!snapshot.trackId || !snapshot.playedAt) {
    return NextResponse.json({
      ok: true,
      playing: false,
      matchesCreated: 0,
    });
  }

  const result = await ingestListeningEvent(supabase, profile.id, {
    trackId: snapshot.trackId,
    trackName: snapshot.trackName,
    artistName: snapshot.artistName,
    albumArtUrl: snapshot.albumArtUrl,
    playedAt: snapshot.playedAt,
  });

  return NextResponse.json({
    ok: true,
    playing: snapshot.isPlaying,
    track: {
      id: snapshot.trackId,
      name: snapshot.trackName,
      artist: snapshot.artistName,
      art: snapshot.albumArtUrl,
    },
    matchesCreated: result.matchCount,
    peersEligible: result.peersEligible ?? 0,
  });
}