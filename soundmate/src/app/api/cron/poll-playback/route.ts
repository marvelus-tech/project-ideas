import { NextRequest, NextResponse } from "next/server";
import { cleanupListeningAndMatches, requireAdmin } from "@/lib/matching";
import { fetchPlaybackSnapshot } from "@/lib/spotify";
import { ensureAccessToken } from "@/lib/spotify-tokens";
import { ingestListeningEvent } from "@/lib/matching";

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = requireAdmin();
  await cleanupListeningAndMatches(supabase);

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select(
      "id, spotify_user_id, display_name, avatar_url, matching_enabled, spotify_refresh_token, spotify_access_token, spotify_token_expires_at, country_code, country_source, show_country_on_matches, country_set_by_user",
    )
    .eq("matching_enabled", true)
    .not("spotify_refresh_token", "is", null)
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let processed = 0;
  for (const profile of profiles ?? []) {
    const token = await ensureAccessToken(supabase, profile);
    if (!token) continue;
    const snapshot = await fetchPlaybackSnapshot(token);
    if (!snapshot.trackId || !snapshot.playedAt) continue;
    await ingestListeningEvent(supabase, profile.id, {
      trackId: snapshot.trackId,
      trackName: snapshot.trackName,
      artistName: snapshot.artistName,
      albumArtUrl: snapshot.albumArtUrl,
      playedAt: snapshot.playedAt,
    });
    processed += 1;
  }

  return NextResponse.json({ ok: true, processed });
}