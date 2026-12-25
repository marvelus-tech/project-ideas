import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  LISTENING_FEED_RAW_CAP,
  collapseListeningRuns,
  enrichListeningItems,
  paginateCollapsedItems,
  windowStartIso,
} from "@/lib/listening-feed";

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

  const collapsed = collapseListeningRuns(events ?? []);
  const { page, nextCursor } = paginateCollapsedItems(collapsed, null, 20);
  const items = enrichListeningItems(page, {
    matchedTrackId: null,
    viewerTrackIds: new Set(),
  });

  return NextResponse.json(
    {
      visible: true,
      windowHours: 24,
      windowStart,
      items,
      nextCursor,
    },
    { headers: NO_STORE },
  );
}