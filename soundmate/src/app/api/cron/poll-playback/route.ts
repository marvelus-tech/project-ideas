import { NextRequest, NextResponse } from "next/server";
import { runPool } from "@/lib/async-pool";
import { isAuthorizedCron } from "@/lib/cron-auth";
import { CRON_USER_BATCH_SIZE } from "@/lib/constants";
import {
  cleanupListeningAndMatches,
  ingestListeningSnapshots,
  requireAdmin,
  type ProfileRow,
} from "@/lib/matching";
import { fetchSpotifyPlaybackBundle } from "@/lib/spotify-playback";
import { ensureAccessToken } from "@/lib/spotify-tokens";

const CRON_SPOTIFY_CONCURRENCY = Number(
  process.env.CRON_SPOTIFY_CONCURRENCY ?? 5,
);

export async function GET(request: NextRequest) {
  return runPollPlayback(request);
}

export async function POST(request: NextRequest) {
  return runPollPlayback(request);
}

async function runPollPlayback(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = requireAdmin();
  await cleanupListeningAndMatches(supabase);

  const { count, error: countErr } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("matching_enabled", true)
    .not("spotify_refresh_token", "is", null);

  if (countErr) {
    return NextResponse.json({ error: countErr.message }, { status: 500 });
  }

  const total = count ?? 0;
  let processed = 0;
  let usersScanned = 0;
  const batchSize = CRON_USER_BATCH_SIZE;

  for (let offset = 0; offset < total; offset += batchSize) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select(
        "id, spotify_user_id, display_name, avatar_url, matching_enabled, spotify_refresh_token, spotify_access_token, spotify_token_expires_at, country_code, country_source, show_country_on_matches, country_set_by_user",
      )
      .eq("matching_enabled", true)
      .not("spotify_refresh_token", "is", null)
      .order("id", { ascending: true })
      .range(offset, offset + batchSize - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const batch = (profiles ?? []) as ProfileRow[];
    usersScanned += batch.length;

    const finished: number[] = [];
    await runPool(batch, CRON_SPOTIFY_CONCURRENCY, async (profile) => {
      try {
        const token = await ensureAccessToken(supabase, profile);
        if (!token) return;
        const { history } = await fetchSpotifyPlaybackBundle(token);
        if (history.length === 0) return;
        await ingestListeningSnapshots(supabase, profile.id, history);
        finished.push(1);
      } catch (err) {
        console.error("[cron] poll failed for user", profile.id, err);
      }
    });
    processed += finished.length;

    if (batch.length < batchSize) break;
  }

  return NextResponse.json({
    ok: true,
    processed,
    usersScanned,
    matchingUsersTotal: total,
  });
}