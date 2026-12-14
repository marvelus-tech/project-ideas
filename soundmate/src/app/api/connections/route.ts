import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { peerDisplayLabel } from "@/lib/peer-label";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile, supabase } = auth;

  const { data, error } = await supabase
    .from("connections")
    .select(
      `
      id,
      user_a_id,
      user_b_id,
      active,
      created_at,
      match_suggestions (
        track_name,
        artist_name,
        album_art_url
      )
    `,
    )
    .or(`user_a_id.eq.${profile.id},user_b_id.eq.${profile.id}`)
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const peerIds = (data ?? []).map((c) =>
    c.user_a_id === profile.id ? c.user_b_id : c.user_a_id,
  );

  const { data: peers } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .in("id", peerIds.length ? peerIds : ["00000000-0000-0000-0000-000000000000"]);

  const peerMap = new Map((peers ?? []).map((p) => [p.id, p]));

  const connectionIds = (data ?? []).map((c) => c.id);
  const lastMessageByConnection = new Map<
    string,
    { body: string; created_at: string }
  >();

  if (connectionIds.length > 0) {
    const { data: recentMessages } = await supabase
      .from("messages")
      .select("connection_id, body, created_at")
      .in("connection_id", connectionIds)
      .order("created_at", { ascending: false })
      .limit(Math.min(connectionIds.length * 3, 100));

    for (const row of recentMessages ?? []) {
      if (!lastMessageByConnection.has(row.connection_id)) {
        lastMessageByConnection.set(row.connection_id, {
          body: row.body,
          created_at: row.created_at,
        });
      }
    }
  }

  return NextResponse.json({
    connections: (data ?? []).map((c) => {
      const peerId =
        c.user_a_id === profile.id ? c.user_b_id : c.user_a_id;
      const suggestion = c.match_suggestions as
        | {
            track_name: string | null;
            artist_name: string | null;
            album_art_url: string | null;
          }
        | {
            track_name: string | null;
            artist_name: string | null;
            album_art_url: string | null;
          }[]
        | null;
      const trackRow = Array.isArray(suggestion) ? suggestion[0] : suggestion;
      const peer = peerMap.get(peerId);
      return {
        id: c.id,
        peer: peer
          ? {
              display_name: peerDisplayLabel(peer.display_name),
              avatar_url: peer.avatar_url,
            }
          : { display_name: "A fellow listener", avatar_url: null },
        track: trackRow
          ? {
              name: trackRow.track_name,
              artist: trackRow.artist_name,
              art: trackRow.album_art_url,
            }
          : null,
        createdAt: c.created_at,
        lastMessage: lastMessageByConnection.get(c.id) ?? null,
      };
    }),
  });
}