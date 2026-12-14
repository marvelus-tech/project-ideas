import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { peerDisplayLabel } from "@/lib/peer-label";

async function loadConnection(
  supabase: ReturnType<typeof import("@/lib/matching").requireAdmin>,
  connectionId: string,
  userId: string,
) {
  const { data, error } = await supabase
    .from("connections")
    .select(
      `
      id,
      user_a_id,
      user_b_id,
      active,
      created_at,
      match_suggestion_id,
      match_suggestions (
        track_id,
        track_name,
        artist_name,
        album_art_url
      )
    `,
    )
    .eq("id", connectionId)
    .maybeSingle();

  if (error || !data) return null;
  if (data.user_a_id !== userId && data.user_b_id !== userId) return null;

  const peerId = data.user_a_id === userId ? data.user_b_id : data.user_a_id;
  const { data: peer } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .eq("id", peerId)
    .maybeSingle();

  const suggestion = data.match_suggestions as
    | {
        track_id: string;
        track_name: string | null;
        artist_name: string | null;
        album_art_url: string | null;
      }
    | {
        track_id: string;
        track_name: string | null;
        artist_name: string | null;
        album_art_url: string | null;
      }[]
    | null;

  const trackRow = Array.isArray(suggestion) ? suggestion[0] : suggestion;

  return {
    id: data.id,
    active: data.active,
    createdAt: data.created_at,
    peer: {
      display_name: peerDisplayLabel(peer?.display_name),
      avatar_url: peer?.avatar_url ?? null,
    },
    track: trackRow
      ? {
          id: trackRow.track_id,
          name: trackRow.track_name,
          artist: trackRow.artist_name,
          art: trackRow.album_art_url,
        }
      : null,
  };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const connection = await loadConnection(auth.supabase, id, auth.profile.id);
  if (!connection) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ connection });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await loadConnection(auth.supabase, id, auth.profile.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { error } = await auth.supabase
    .from("connections")
    .update({ active: false, ended_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}