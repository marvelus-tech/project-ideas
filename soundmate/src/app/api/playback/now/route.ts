import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { fetchPlaybackSnapshotLight } from "@/lib/spotify-playback";
import { ensureAccessToken } from "@/lib/spotify-tokens";

/** Lightweight now-playing for the shell UI (one Spotify API call). */
export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile } = auth;
  if (!profile.matching_enabled) {
    return NextResponse.json({ ok: true, playing: false, track: null });
  }

  const accessToken = await ensureAccessToken(auth.supabase, profile);
  if (!accessToken) {
    return NextResponse.json(
      { error: "Spotify not connected" },
      { status: 400 },
    );
  }

  const snapshot = await fetchPlaybackSnapshotLight(accessToken);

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
  });
}