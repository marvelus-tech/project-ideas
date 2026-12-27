import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedCron } from "@/lib/cron-auth";
import { CRON_USER_BATCH_SIZE } from "@/lib/constants";
import {
  cleanupListeningAndMatches,
  ingestListeningSnapshots,
  requireAdmin,
} from "@/lib/matching";
import { fetchListeningHistoryForMatching } from "@/lib/spotify-playback";
import { ensureAccessToken } from "@/lib/spotify-tokens";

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

  let processed = 0;
  let offset = 0;
  let batches = 0;

  while (batches < 50) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select(
        "id, spotify_user_id, display_name, avatar_url, matching_enabled, spotify_refresh_token, spotify_access_token, spotify_token_expires_at, country_code, country_source, show_country_on_matches, country_set_by_user",
      )
      .eq("matching_enabled", true)
      .not("spotify_refresh_token", "is", null)
      .order("id", { ascending: true })
      .range(offset, offset + CRON_USER_BATCH_SIZE - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const batch = profiles ?? [];
    if (batch.length === 0) break;

    for (const profile of batch) {
      try {
        const token = await ensureAccessToken(supabase, profile);
        if (!token) continue;
        const { history } = await fetchListeningHistoryForMatching(token);
        if (history.length === 0) continue;
        await ingestListeningSnapshots(supabase, profile.id, history);
        processed += 1;
      } catch (err) {
        console.error("[cron] poll failed for user", profile.id, err);
      }
    }

    offset += batch.length;
    batches += 1;
    if (batch.length < CRON_USER_BATCH_SIZE) break;
  }

  return NextResponse.json({ ok: true, processed, usersScanned: offset });
}