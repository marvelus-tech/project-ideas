import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { checkFeedRateLimit } from "@/lib/feed-rate-limit";
import { requireAdmin } from "@/lib/matching";
import {
  peerSharingVisible,
  windowStartIso,
} from "@/lib/listening-feed";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import {
  isMissingTrackReactionsTable,
  isTrackReactionKind,
  type TrackReactionKind,
} from "@/lib/track-reactions";

const NO_STORE = { "Cache-Control": "private, no-store" };

type AdminClient = ReturnType<typeof requireAdmin>;

async function loadActiveConnection(
  supabase: AdminClient,
  connectionId: string,
  viewerId: string,
) {
  const { data, error } = await supabase
    .from("connections")
    .select("id, user_a_id, user_b_id, active")
    .eq("id", connectionId)
    .maybeSingle();
  if (error || !data) return null;
  if (!data.active) return "ended" as const;
  if (data.user_a_id !== viewerId && data.user_b_id !== viewerId) return null;
  const peerId =
    data.user_a_id === viewerId ? data.user_b_id : data.user_a_id;
  return { connectionId: data.id, peerId };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const { id } = await context.params;
  const conn = await loadActiveConnection(
    auth.supabase,
    id,
    auth.profile.id,
  );
  if (conn === null || conn === "ended") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE },
    );
  }

  const { data: peerRow } = await auth.supabase
    .from("profiles")
    .select(
      "share_24h_feed, share_24h_feed_consented_at, matching_enabled",
    )
    .eq("id", conn.peerId)
    .maybeSingle();

  if (!peerRow || !peerSharingVisible(peerRow)) {
    return NextResponse.json(
      { reactions: [], enabled: false, degraded: false },
      { headers: NO_STORE },
    );
  }

  const { data, error } = await auth.supabase
    .from("track_reactions")
    .select(
      "id, connection_id, sender_id, track_id, track_name, artist_name, reaction, created_at",
    )
    .eq("connection_id", conn.connectionId)
    .order("created_at", { ascending: false })
    .limit(80);

  if (error) {
    if (isMissingTrackReactionsTable(error)) {
      return NextResponse.json(
        { reactions: [], enabled: true, degraded: true },
        { headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      reactions: data ?? [],
      enabled: true,
      degraded: false,
      windowStart: windowStartIso(),
    },
    { headers: NO_STORE },
  );
}

export async function POST(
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
  if (conn === null || conn === "ended") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE },
    );
  }

  const { data: peerRow } = await auth.supabase
    .from("profiles")
    .select(
      "share_24h_feed, share_24h_feed_consented_at, matching_enabled",
    )
    .eq("id", conn.peerId)
    .maybeSingle();

  if (!peerRow || !peerSharingVisible(peerRow)) {
    return NextResponse.json(
      { error: "Peer feed not shared" },
      { status: 403, headers: NO_STORE },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: NO_STORE },
    );
  }

  const trackId = normalizeSpotifyTrackId(
    typeof body.trackId === "string" ? body.trackId : "",
  );
  if (!trackId) {
    return NextResponse.json(
      { error: "trackId required" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!isTrackReactionKind(body.reaction)) {
    return NextResponse.json(
      { error: "Invalid reaction" },
      { status: 400, headers: NO_STORE },
    );
  }
  const reaction = body.reaction as TrackReactionKind;
  const trackName =
    typeof body.trackName === "string" ? body.trackName.slice(0, 500) : null;
  const artistName =
    typeof body.artistName === "string" ? body.artistName.slice(0, 500) : null;

  const { data: existing } = await auth.supabase
    .from("track_reactions")
    .select("id")
    .eq("connection_id", conn.connectionId)
    .eq("sender_id", auth.profile.id)
    .eq("track_id", trackId)
    .eq("reaction", reaction)
    .maybeSingle();

  if (existing?.id) {
    const { error: delErr } = await auth.supabase
      .from("track_reactions")
      .delete()
      .eq("id", existing.id);
    if (delErr) {
      if (isMissingTrackReactionsTable(delErr)) {
        return NextResponse.json(
          { toggled: false, active: false, degraded: true },
          { headers: NO_STORE },
        );
      }
      return NextResponse.json(
        { error: delErr.message },
        { status: 500, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { toggled: true, active: false, reaction },
      { headers: NO_STORE },
    );
  }

  const { data: inserted, error: insErr } = await auth.supabase
    .from("track_reactions")
    .insert({
      connection_id: conn.connectionId,
      sender_id: auth.profile.id,
      track_id: trackId,
      track_name: trackName,
      artist_name: artistName,
      reaction,
    })
    .select("id, created_at")
    .single();

  if (insErr) {
    if (isMissingTrackReactionsTable(insErr)) {
      return NextResponse.json(
        { toggled: false, active: false, degraded: true },
        { headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { error: insErr.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      toggled: true,
      active: true,
      reaction,
      id: inserted.id,
      createdAt: inserted.created_at,
    },
    { headers: NO_STORE },
  );
}