import {
  LISTENING_RETENTION_MS,
  MAX_MATCH_SUGGESTIONS,
  MATCH_WINDOW_MS,
} from "@/lib/constants";
import {
  effectiveExpiresAt,
  establishmentExpiryFields,
  expiresAtFromOverlap,
  isExpired,
} from "@/lib/match-expiry";
import { LISTENING_FEED_RAW_CAP } from "@/lib/listening-feed";
import { listeningEventDedupeKey } from "@/lib/listening-event-keys";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Deletes listening_events past expires_at; run on ingest and cron. */
export async function purgeExpiredListeningEvents(supabase: SupabaseClient) {
  const now = new Date().toISOString();
  await supabase.from("listening_events").delete().lt("expires_at", now);
}

export async function cleanupListeningAndMatches(supabase: SupabaseClient) {
  await purgeExpiredListeningEvents(supabase);
  await expireStaleMatchSuggestions(supabase);
}

export async function expireStaleMatchSuggestions(supabase: SupabaseClient) {
  const now = new Date().toISOString();
  await supabase
    .from("match_suggestions")
    .update({
      status: "expired",
      track_name: null,
      artist_name: null,
      album_art_url: null,
    })
    .eq("status", "pending")
    .lt("expires_at", now);

  const { data: legacy } = await supabase
    .from("match_suggestions")
    .select("id, created_at")
    .eq("status", "pending")
    .is("expires_at", null);

  for (const row of legacy ?? []) {
    if (
      isExpired(
        effectiveExpiresAt(null, null, row.created_at as string),
      )
    ) {
      await supabase
        .from("match_suggestions")
        .update({
          status: "expired",
          track_name: null,
          artist_name: null,
          album_art_url: null,
        })
        .eq("id", row.id);
    }
  }
}

export type ProfileRow = {
  id: string;
  spotify_user_id: string;
  display_name: string;
  avatar_url: string | null;
  matching_enabled: boolean;
  spotify_refresh_token: string | null;
  spotify_access_token: string | null;
  spotify_token_expires_at: string | null;
  is_premium?: boolean | null;
  account_email?: string | null;
  country_code: string | null;
  country_source: "settings" | "spotify" | "ip" | null;
  show_country_on_matches: boolean;
  country_set_by_user: boolean;
  share_24h_feed?: boolean;
  share_24h_feed_consented_at?: string | null;
  share_24h_feed_prompted_at?: string | null;
};

/** Must match Postgres `uuid < uuid` / match_suggestions_user_order check. */
export function orderedPair(a: string, b: string): [string, string] {
  const ah = a.toLowerCase().replace(/-/g, "");
  const bh = b.toLowerCase().replace(/-/g, "");
  return ah < bh ? [a, b] : [b, a];
}

export async function getProfileById(
  supabase: SupabaseClient,
  id: string,
): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, spotify_user_id, display_name, avatar_url, matching_enabled, spotify_refresh_token, spotify_access_token, spotify_token_expires_at, is_premium, account_email, country_code, country_source, show_country_on_matches, country_set_by_user, share_24h_feed, share_24h_feed_consented_at, share_24h_feed_prompted_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export type ListeningSnapshot = {
  trackId: string;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  playedAt: Date;
};

export async function ingestListeningSnapshots(
  supabase: SupabaseClient,
  userId: string,
  snapshots: ListeningSnapshot[],
) {
  await purgeExpiredListeningEvents(supabase);

  const windowStart = new Date(Date.now() - LISTENING_RETENTION_MS).toISOString();
  const normalized: ListeningSnapshot[] = [];
  const seen = new Set<string>();

  for (const snap of snapshots) {
    const trackId = normalizeSpotifyTrackId(snap.trackId);
    if (!trackId) continue;
    if (snap.playedAt.getTime() < Date.now() - LISTENING_RETENTION_MS) continue;
    const key = listeningEventDedupeKey(trackId, snap.playedAt);
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push({ ...snap, trackId });
  }

  if (normalized.length === 0) {
    return { inserted: 0, tracksProcessed: 0 };
  }

  const trackIds = [...new Set(normalized.map((s) => s.trackId))];
  const { data: existing } = await supabase
    .from("listening_events")
    .select("track_id, played_at")
    .eq("user_id", userId)
    .gte("played_at", windowStart)
    .in("track_id", trackIds);

  const existingKeys = new Set(
    (existing ?? []).map((r) =>
      listeningEventDedupeKey(r.track_id as string, r.played_at as string),
    ),
  );

  const toInsert = normalized
    .filter((s) => !existingKeys.has(listeningEventDedupeKey(s.trackId, s.playedAt)))
    .map((s) => ({
      user_id: userId,
      track_id: s.trackId,
      track_name: s.trackName,
      artist_name: s.artistName,
      album_art_url: s.albumArtUrl,
      played_at: new Date(s.playedAt.getTime()).toISOString(),
      expires_at: new Date(
        s.playedAt.getTime() + LISTENING_RETENTION_MS,
      ).toISOString(),
    }));

  let inserted = 0;
  for (const row of toInsert) {
    const { error: insertError } = await supabase
      .from("listening_events")
      .insert(row);
    if (insertError?.code === "23505") continue;
    if (insertError) throw insertError;
    inserted += 1;
  }

  await purgeExpiredListeningEvents(supabase);
  const { tracksProcessed } = await ensureMatchesForUser(supabase, userId);

  return { inserted, tracksProcessed };
}

export async function ingestListeningEvent(
  supabase: SupabaseClient,
  userId: string,
  snapshot: ListeningSnapshot,
) {
  const result = await ingestListeningSnapshots(supabase, userId, [snapshot]);
  return {
    matchCount: result.tracksProcessed,
    peersEligible: 0,
    inserted: result.inserted,
  };
}

export async function findAndCreateMatches(
  supabase: SupabaseClient,
  userId: string,
  snapshot: {
    trackId: string;
    trackName: string | null;
    artistName: string | null;
    albumArtUrl: string | null;
    playedAt: Date;
  },
) {
  await expireStaleMatchSuggestions(supabase);

  const myPlayedAt = snapshot.playedAt;
  const trackId = normalizeSpotifyTrackId(snapshot.trackId);
  if (!trackId) return { matchCount: 0, peersEligible: 0 };

  const windowStart = new Date(Date.now() - MATCH_WINDOW_MS).toISOString();

  const { data: events, error } = await supabase
    .from("listening_events")
    .select("user_id, played_at, track_id")
    .gte("played_at", windowStart)
    .neq("user_id", userId)
    .eq("track_id", trackId)
    .order("played_at", { ascending: false })
    .limit(500);

  if (error) throw error;

  const latestPlayByUser = new Map<string, string>();
  for (const row of events ?? []) {
    const uid = row.user_id as string;
    if (!latestPlayByUser.has(uid)) {
      latestPlayByUser.set(uid, row.played_at as string);
    }
  }

  const peersByRecency = [...latestPlayByUser.entries()]
    .sort(
      (a, b) =>
        new Date(b[1]).getTime() - new Date(a[1]).getTime(),
    )
    .map(([id]) => id);

  if (peersByRecency.length === 0) return { matchCount: 0, peersEligible: 0 };

  const { data: profiles, error: profErr } = await supabase
    .from("profiles")
    .select("id")
    .in("id", peersByRecency)
    .eq("matching_enabled", true);
  if (profErr) throw profErr;

  const enabled = new Set((profiles ?? []).map((p) => p.id as string));
  const uniquePeerIds = peersByRecency
    .filter((id) => enabled.has(id))
    .slice(0, MAX_MATCH_SUGGESTIONS);

  const created = [];
  for (const peerId of uniquePeerIds) {
    const [userA, userB] = orderedPair(userId, peerId);
    const peerPlayedAt = latestPlayByUser.get(peerId);
    if (!peerPlayedAt) continue;

    const expiry = establishmentExpiryFields(myPlayedAt, peerPlayedAt);

    const { data: existing } = await supabase
      .from("match_suggestions")
      .select(
        "id, status, overlap_at, expires_at, user_a_status, user_b_status",
      )
      .eq("user_a_id", userA)
      .eq("user_b_id", userB)
      .eq("track_id", trackId)
      .maybeSingle();

    if (existing?.status === "connected") {
      continue;
    }

    if (existing?.status === "pending") {
      // Timer is fixed at establishment; do not extend on later app visits or ingests.
      if (!existing.overlap_at || !existing.expires_at) {
        await supabase
          .from("match_suggestions")
          .update({
            ...expiry,
            track_name: snapshot.trackName,
            artist_name: snapshot.artistName,
            album_art_url: snapshot.albumArtUrl,
          })
          .eq("id", existing.id);
      }
      continue;
    }

    if (existing?.status === "declined") {
      continue;
    }

    if (existing?.status === "expired") {
      const overlapAt = existing.overlap_at as string | null;
      if (!overlapAt) continue;
      const connectExpires = expiresAtFromOverlap(new Date(overlapAt)).toISOString();
      if (isExpired(connectExpires)) continue;

      const aStatus = existing.user_a_status as string;
      const bStatus = existing.user_b_status as string;
      const rowStatus =
        aStatus === "accepted" && bStatus === "accepted"
          ? "connected"
          : "pending";

      const { data: revived, error: reviveErr } = await supabase
        .from("match_suggestions")
        .update({
          status: rowStatus,
          track_name: snapshot.trackName,
          artist_name: snapshot.artistName,
          album_art_url: snapshot.albumArtUrl,
          overlap_at: overlapAt,
          expires_at: connectExpires,
        })
        .eq("id", existing.id)
        .select("id")
        .single();
      if (!reviveErr && revived) created.push(revived);
      else if (reviveErr) {
        console.error("[match] revive failed", reviveErr.code);
      }
      continue;
    }

    const { data: inserted, error: insertErr } = await supabase
      .from("match_suggestions")
      .insert({
        user_a_id: userA,
        user_b_id: userB,
        track_id: trackId,
        track_name: snapshot.trackName,
        artist_name: snapshot.artistName,
        album_art_url: snapshot.albumArtUrl,
        ...expiry,
      })
      .select("id")
      .single();

    if (!insertErr && inserted) {
      created.push(inserted);
    } else if (insertErr) {
      console.error("[match] insert failed", insertErr.code);
    }
  }

  return {
    matchCount: created.length,
    peersEligible: uniquePeerIds.length,
  };
}

/** Expire stale rows, then scan this user's listening_events in the 24h window. */
export async function refreshUserMatches(
  supabase: SupabaseClient,
  userId: string,
) {
  await expireStaleMatchSuggestions(supabase);
  return ensureMatchesForUser(supabase, userId);
}

/**
 * Re-run matching from this user's stored listening_events (no new Spotify poll).
 */
export async function ensureMatchesForUser(
  supabase: SupabaseClient,
  userId: string,
) {
  const profile = await getProfileById(supabase, userId);
  if (!profile?.matching_enabled) {
    return { tracksProcessed: 0 };
  }

  const windowStart = new Date(Date.now() - MATCH_WINDOW_MS).toISOString();
  const { data: myEvents, error } = await supabase
    .from("listening_events")
    .select(
      "track_id, track_name, artist_name, album_art_url, played_at",
    )
    .eq("user_id", userId)
    .gte("played_at", windowStart)
    .order("played_at", { ascending: false })
    .limit(LISTENING_FEED_RAW_CAP);

  if (error) throw error;

  const latestByTrack = new Map<
    string,
    {
      trackId: string;
      trackName: string | null;
      artistName: string | null;
      albumArtUrl: string | null;
      playedAt: Date;
    }
  >();

  for (const row of myEvents ?? []) {
    const trackId = normalizeSpotifyTrackId(row.track_id as string);
    if (!trackId || latestByTrack.has(trackId)) continue;
    latestByTrack.set(trackId, {
      trackId,
      trackName: row.track_name as string | null,
      artistName: row.artist_name as string | null,
      albumArtUrl: row.album_art_url as string | null,
      playedAt: new Date(row.played_at as string),
    });
  }

  for (const snap of latestByTrack.values()) {
    await findAndCreateMatches(supabase, userId, snap);
  }

  return { tracksProcessed: latestByTrack.size };
}

export async function respondToMatch(
  supabase: SupabaseClient,
  userId: string,
  matchId: string,
  action: "accept" | "decline",
) {
  await expireStaleMatchSuggestions(supabase);

  const { data: match, error } = await supabase
    .from("match_suggestions")
    .select("*")
    .eq("id", matchId)
    .single();
  if (error || !match) throw new Error("Match not found");

  const isA = match.user_a_id === userId;
  const isB = match.user_b_id === userId;
  if (!isA && !isB) throw new Error("Not a participant");

  const expiresAt = effectiveExpiresAt(
    match.expires_at as string | null,
    match.overlap_at as string | null,
    match.created_at as string,
  );
  if (match.status === "expired" || isExpired(expiresAt)) {
    if (match.status === "pending") {
      await supabase
        .from("match_suggestions")
        .update({ status: "expired" })
        .eq("id", matchId);
    }
    throw new Error(
      "This match has expired. Connect within 72h of your shared listen.",
    );
  }

  const statusField = isA ? "user_a_status" : "user_b_status";
  const newStatus = action === "accept" ? "accepted" : "declined";
  const updates: Record<string, string> = {
    [statusField]: newStatus,
  };

  const otherStatus = isA ? match.user_b_status : match.user_a_status;
  if (action === "decline") {
    updates.status = "declined";
  } else if (otherStatus === "accepted") {
    updates.status = "connected";
  }

  const { data: updated, error: upErr } = await supabase
    .from("match_suggestions")
    .update(updates)
    .eq("id", matchId)
    .select("*")
    .single();
  if (upErr) throw upErr;

  let connectionId: string | null = null;
  if (updated.status === "connected") {
    const [userA, userB] = orderedPair(
      updated.user_a_id,
      updated.user_b_id,
    );
    const { data: existingConn } = await supabase
      .from("connections")
      .select("id")
      .eq("user_a_id", userA)
      .eq("user_b_id", userB)
      .eq("active", true)
      .maybeSingle();

    if (existingConn) {
      connectionId = existingConn.id;
    } else {
      const { data: conn, error: connErr } = await supabase
        .from("connections")
        .insert({
          user_a_id: userA,
          user_b_id: userB,
          match_suggestion_id: matchId,
        })
        .select("id")
        .single();
      if (!connErr && conn) connectionId = conn.id;
      else if (connErr) {
        const { data: revived } = await supabase
          .from("connections")
          .select("id")
          .eq("user_a_id", userA)
          .eq("user_b_id", userB)
          .eq("active", true)
          .maybeSingle();
        connectionId = revived?.id ?? null;
      }
    }
  }

  return { match: updated, connectionId };
}

export function requireAdmin() {
  const supabase = createAdminClient();
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }
  return supabase;
}