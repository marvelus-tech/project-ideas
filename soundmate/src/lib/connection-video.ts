import type { SupabaseClient } from "@supabase/supabase-js";
import { peerDisplayLabel } from "@/lib/peer-label";

export type ConnectionVideoContext = {
  connectionId: string;
  active: boolean;
  peer: { display_name: string; avatar_url: string | null };
  track: {
    id: string;
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
};

export async function loadConnectionVideoContext(
  supabase: SupabaseClient,
  connectionId: string,
  userId: string,
): Promise<ConnectionVideoContext | null> {
  const { data, error } = await supabase
    .from("connections")
    .select(
      `
      id,
      user_a_id,
      user_b_id,
      active,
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
    .select("display_name, avatar_url")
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
    connectionId: data.id,
    active: data.active,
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