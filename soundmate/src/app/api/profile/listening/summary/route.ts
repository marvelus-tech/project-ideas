import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  LISTENING_FEED_RAW_CAP,
  windowStartIso,
} from "@/lib/listening-feed";
import { parseReleaseYearFromLinerCards } from "@/lib/personal-listening-summary-years";
import { buildPersonal24hSummary } from "@/lib/personal-listening-summary";
import { findNearMissCandidates } from "@/lib/near-misses";
import type { LinerNoteCard } from "@/lib/liner-notes/types";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const nowIso = new Date().toISOString();
  const windowStart = windowStartIso();

  const { data: events } = await auth.supabase
    .from("listening_events")
    .select(
      "track_id, track_name, artist_name, album_art_url, played_at",
    )
    .eq("user_id", auth.profile.id)
    .gte("played_at", windowStart)
    .gt("expires_at", nowIso)
    .order("played_at", { ascending: false })
    .limit(LISTENING_FEED_RAW_CAP);

  let nearMissCount = 0;
  try {
    if (auth.profile.matching_enabled) {
      const candidates = await findNearMissCandidates(
        auth.supabase,
        auth.profile.id,
      );
      nearMissCount = candidates.length;
    }
  } catch {
    nearMissCount = 0;
  }

  const trackIds = [
    ...new Set((events ?? []).map((e) => e.track_id as string)),
  ].slice(0, 40);

  const linerYearsByTrack = new Map<string, number | null>();
  if (trackIds.length > 0) {
    const { data: notes } = await auth.supabase
      .from("track_liner_notes")
      .select("track_id, cards, status")
      .in("track_id", trackIds)
      .eq("status", "ready");
    for (const row of notes ?? []) {
      const cards = (row.cards ?? []) as LinerNoteCard[];
      linerYearsByTrack.set(
        row.track_id as string,
        parseReleaseYearFromLinerCards(cards),
      );
    }
  }

  const summary = buildPersonal24hSummary({
    events: events ?? [],
    linerYearsByTrack,
    nearMissCount,
  });

  return NextResponse.json(
    {
      summary,
      windowStart,
      windowHours: 24,
    },
    { headers: NO_STORE },
  );
}