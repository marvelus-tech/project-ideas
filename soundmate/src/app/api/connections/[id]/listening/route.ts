import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { checkFeedRateLimit } from "@/lib/feed-rate-limit";
import {
  LISTENING_FEED_PAGE_DEFAULT,
  LISTENING_FEED_PAGE_MAX,
  LISTENING_FEED_RAW_CAP,
  collapseListeningRuns,
  enrichListeningItems,
  paginateCollapsedItems,
  peerSharingVisible,
  windowStartIso,
} from "@/lib/listening-feed";
import { requireAdmin } from "@/lib/matching";
import { mapPeerForClient } from "@/lib/peer-profile";

const NO_STORE = { "Cache-Control": "private, no-store" };

type AdminClient = ReturnType<typeof requireAdmin>;

async function loadActiveConnection(
  supabase: AdminClient,
  connectionId: string,
  viewerId: string,
) {
  const { data, error } = await supabase
    .from("connections")
    .select("id, user_a_id, user_b_id, active, match_suggestion_id")
    .eq("id", connectionId)
    .maybeSingle();
  if (error || !data) return null;
  if (!data.active) return "ended" as const;
  if (data.user_a_id !== viewerId && data.user_b_id !== viewerId) return null;
  const peerId =
    data.user_a_id === viewerId ? data.user_b_id : data.user_a_id;
  return {
    connectionId: data.id,
    peerId,
    matchSuggestionId: data.match_suggestion_id as string,
  };
}

async function viewerTrackIdsInWindow(
  supabase: AdminClient,
  viewerId: string,
  windowStart: string,
  nowIso: string,
) {
  const { data } = await supabase
    .from("listening_events")
    .select("track_id")
    .eq("user_id", viewerId)
    .gte("played_at", windowStart)
    .gt("expires_at", nowIso)
    .limit(LISTENING_FEED_RAW_CAP);
  return new Set((data ?? []).map((r) => r.track_id as string));
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const rate = checkFeedRateLimit(auth.profile.id);
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: NO_STORE },
    );
  }

  const { id } = await context.params;
  const conn = await loadActiveConnection(
    auth.supabase,
    id,
    auth.profile.id,
  );
  if (conn === null) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE },
    );
  }
  if (conn === "ended") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE },
    );
  }

  const { data: peerRow } = await auth.supabase
    .from("profiles")
    .select(
      "id, display_name, avatar_url, country_code, show_country_on_matches, share_24h_feed, share_24h_feed_consented_at, matching_enabled",
    )
    .eq("id", conn.peerId)
    .maybeSingle();

  const peer = mapPeerForClient(peerRow ?? undefined);
  const base = {
    connectionId: conn.connectionId,
    peer,
    windowHours: 24,
    windowStart: windowStartIso(),
  };

  if (!peerRow || !peerSharingVisible(peerRow)) {
    return NextResponse.json(
      {
        ...base,
        visible: false,
        reason: "private",
        items: [],
      },
      { headers: NO_STORE },
    );
  }

  const nowIso = new Date().toISOString();
  const windowStart = windowStartIso();

  const cursor = request.nextUrl.searchParams.get("cursor");
  const limitRaw = Number(request.nextUrl.searchParams.get("limit"));
  const limit = Math.min(
    LISTENING_FEED_PAGE_MAX,
    Number.isFinite(limitRaw) && limitRaw > 0
      ? limitRaw
      : LISTENING_FEED_PAGE_DEFAULT,
  );

  const { data: events } = await auth.supabase
    .from("listening_events")
    .select(
      "track_id, track_name, artist_name, album_art_url, played_at",
    )
    .eq("user_id", conn.peerId)
    .gte("played_at", windowStart)
    .gt("expires_at", nowIso)
    .order("played_at", { ascending: false })
    .limit(LISTENING_FEED_RAW_CAP);

  let matchedTrackId: string | null = null;
  if (conn.matchSuggestionId) {
    const { data: suggestion } = await auth.supabase
      .from("match_suggestions")
      .select("track_id")
      .eq("id", conn.matchSuggestionId)
      .maybeSingle();
    matchedTrackId = (suggestion?.track_id as string) ?? null;
  }

  const viewerIds = await viewerTrackIdsInWindow(
    auth.supabase,
    auth.profile.id,
    windowStart,
    nowIso,
  );

  const collapsed = collapseListeningRuns(events ?? []);
  const { page, nextCursor } = paginateCollapsedItems(
    collapsed,
    cursor,
    limit,
  );
  const items = enrichListeningItems(page, {
    matchedTrackId,
    viewerTrackIds: viewerIds,
  });

  return NextResponse.json(
    {
      ...base,
      visible: true,
      items,
      nextCursor,
    },
    { headers: NO_STORE },
  );
}