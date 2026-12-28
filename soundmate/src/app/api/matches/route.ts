import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  expireStaleMatchSuggestions,
  refreshUserMatches,
} from "@/lib/matching";
import { effectiveExpiresAt, isExpired } from "@/lib/match-expiry";
import {
  matchPeriodForOverlap,
  overlapStillVisible,
} from "@/lib/match-periods";
import { mapPeerForClient } from "@/lib/peer-profile";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile, supabase } = auth;

  if (profile.matching_enabled) {
    await refreshUserMatches(supabase, profile.id);
  } else {
    await expireStaleMatchSuggestions(supabase);
  }

  const { data, error } = await supabase
    .from("match_suggestions")
    .select(
      "id, track_id, track_name, artist_name, album_art_url, user_a_id, user_b_id, user_a_status, user_b_status, status, created_at, overlap_at, expires_at",
    )
    .or(`user_a_id.eq.${profile.id},user_b_id.eq.${profile.id}`)
    .in("status", ["pending", "connected"])
    .order("overlap_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const peerIds = new Set<string>();
  for (const row of data ?? []) {
    peerIds.add(row.user_a_id === profile.id ? row.user_b_id : row.user_a_id);
  }

  const { data: peers } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, country_code, show_country_on_matches")
    .in("id", [...peerIds]);

  const peerMap = new Map((peers ?? []).map((p) => [p.id, p]));

  const connectedIds = (data ?? [])
    .filter((row) => row.status === "connected")
    .map((row) => row.id);

  const connectionByMatch = new Map<string, string>();
  if (connectedIds.length) {
    const { data: connections } = await supabase
      .from("connections")
      .select("id, match_suggestion_id")
      .in("match_suggestion_id", connectedIds);
    for (const c of connections ?? []) {
      if (c.match_suggestion_id) {
        connectionByMatch.set(c.match_suggestion_id, c.id);
      }
    }
  }

  const rows = (data ?? []).filter((row) => {
    if (row.status === "connected") return true;
    if (row.status !== "pending") return false;
    const exp = effectiveExpiresAt(
      row.expires_at as string | null,
      row.overlap_at as string | null,
      row.created_at as string,
    );
    if (isExpired(exp)) return false;
    return overlapStillVisible(
      row.overlap_at as string | null,
      row.created_at as string,
    );
  });

  const matches = rows.map((row) => {
    const peerId =
      row.user_a_id === profile.id ? row.user_b_id : row.user_a_id;
    const myStatus =
      row.user_a_id === profile.id ? row.user_a_status : row.user_b_status;
    const theirStatus =
      row.user_a_id === profile.id ? row.user_b_status : row.user_a_status;
    return {
      id: row.id,
      track: {
        id: row.track_id,
        name: row.track_name,
        artist: row.artist_name,
        art: row.album_art_url,
      },
      status: row.status,
      myStatus,
      theirStatus,
      peer: mapPeerForClient(peerMap.get(peerId)),
      createdAt: row.created_at,
      connectionId: connectionByMatch.get(row.id) ?? null,
      expiresAt: effectiveExpiresAt(
        row.expires_at as string | null,
        row.overlap_at as string | null,
        row.created_at as string,
      ),
      overlapAt: row.overlap_at as string | null,
      matchPeriod:
        row.status === "pending"
          ? matchPeriodForOverlap(
              row.overlap_at as string | null,
              row.created_at as string,
            )
          : undefined,
    };
  });

  return NextResponse.json({ matches });
}