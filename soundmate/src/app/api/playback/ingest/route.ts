import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { ingestListeningSnapshots } from "@/lib/matching";
import { applyIpCountryIfNeeded } from "@/lib/profile-country";
import { fetchSpotifyPlaybackBundle } from "@/lib/spotify-playback";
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

  const { history, snapshot } = await fetchSpotifyPlaybackBundle(accessToken);

  if (history.length === 0) {
    return NextResponse.json({
      ok: true,
      playing: snapshot.isPlaying,
      track: snapshot.trackId
        ? {
            id: snapshot.trackId,
            name: snapshot.trackName,
            artist: snapshot.artistName,
            art: snapshot.albumArtUrl,
          }
        : null,
      matchesCreated: 0,
      imported: 0,
    });
  }

  const ingestResult = await ingestListeningSnapshots(
    supabase,
    profile.id,
    history,
  );

  return NextResponse.json({
    ok: true,
    playing: snapshot.isPlaying,
    track: snapshot.trackId
      ? {
          id: snapshot.trackId,
          name: snapshot.trackName,
          artist: snapshot.artistName,
          art: snapshot.albumArtUrl,
        }
      : null,
    matchesCreated: ingestResult.tracksProcessed,
    imported: ingestResult.inserted,
  });
}