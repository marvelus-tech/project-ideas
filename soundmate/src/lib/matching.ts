import {
  LISTENING_RETENTION_MS,
  MAX_MATCH_SUGGESTIONS,
  MATCH_WINDOW_MS,
} from "@/lib/constants";
import {
  effectiveExpiresAt,
  establishmentExpiryFields,
  isExpired,
} from "@/lib/match-expiry";
import { LISTENING_FEED_RAW_CAP } from "@/lib/listening-feed";
import {
  listeningEventDedupeKey,
  sameListeningPlay,
} from "@/lib/listening-event-keys";
import { isNewSharedListen } from "@/lib/match-rematch";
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

function listeningRowStored(
  existing: { track_id: string; played_at: string }[],
  trackId: string,
  playedAt: Date,
): boolean {
  return existing.some(
    (ex) =>
      listeningEventDedupeKey(ex.track_id, ex.played_at) ===
        listeningEventDedupeKey(trackId, playedAt) ||
      sameListeningPlay(ex.track_id, ex.played_at, trackId, playedAt),
  );
}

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
  const { data: existingRows } = await supabase
    .from("listening_events")
    .select("id, track_id, played_at")
    .eq("user_id", userId)
    .gte("played_at", windowStart)
    .in("track_id", trackIds);

  const existing = existingRows ?? [];

  const toInsert = normalized
    .filter((s) => !listeningRowStored(existing, s.trackId, s.playedAt))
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

  const staleIds: string[] = [];
  for (const row of toInsert) {
    for (const ex of existing) {
      if (
        sameListeningPlay(
          ex.track_id,
          ex.played_at,
          row.track_id,
          row.played_at,
        ) &&
        listeningEventDedupeKey(ex.track_id, ex.played_at) !==
          listeningEventDedupeKey(row.track_id, row.played_at)
      ) {
        staleIds.push(ex.id as string);
      }
    }
  }
  if (staleIds.length > 0) {
    await supabase.from("listening_events").delete().in("id", [...new Set(staleIds)]);
  }

  let inserted = 0;
  if (toInsert.length > 0) {
    const { error: insertError } = await supabase
      .from("listening_events")
      .insert(toInsert);
    if (insertError?.code === "23505") {
      for (const row of toInsert) {
        const { error: oneErr } = await supabase
          .from("listening_events")
          .insert(row);
        if (!oneErr) inserted += 1;
        else if (oneErr.code !== "23505") throw oneErr;
      }
    } else if (insertError) {
      throw insertError;
    } else {
      inserted = toInsert.length;
    }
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

type StoredMatchRow = {
  id: string;
  user_a_id: string;
  user_b_id: string;
  track_id: string;
  status: string;
  overlap_at: string | null;
  expires_at: string | null;
  user_a_status: string;
  user_b_status: string;
};

function matchPairKey(userA: string, userB: string, trackId: string): string {
  return `${userA}:${userB}:${trackId}`;
}

async function bulkFindAndCreateMatches(
  supabase: SupabaseClient,
  userId: string,
  snapshots: ListeningSnapshot[],
): Promise<{ matchCount: number; peersEligible: number }> {
  if (snapshots.length === 0) {
    return { matchCount: 0, peersEligible: 0 };
  }

  await expireStaleMatchSuggestions(supabase);

  const windowStart = new Date(Date.now() - MATCH_WINDOW_MS).toISOString();
  const trackIds = [...new Set(snapshots.map((s) => s.trackId))];

  const { data: peerEvents, error: peerErr } = await supabase
    .from("listening_events")
    .select("user_id, track_id, played_at")
    .in("track_id", trackIds)
    .gte("played_at", windowStart)
    .neq("user_id", userId)
    .order("played_at", { ascending: false })
    .limit(5000);
  if (peerErr) throw peerErr;

  const peerLatest = new Map<string, Map<string, string>>();
  for (const row of peerEvents ?? []) {
    const tid = row.track_id as string;
    const uid = row.user_id as string;
    if (!peerLatest.has(tid)) peerLatest.set(tid, new Map());
    const byUser = peerLatest.get(tid)!;
    if (!byUser.has(uid)) byUser.set(uid, row.played_at as string);
  }

  const { data: existingMatches, error: matchErr } = await supabase
    .from("match_suggestions")
    .select(
      "id, user_a_id, user_b_id, track_id, status, overlap_at, expires_at, user_a_status, user_b_status",
    )
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
    .in("track_id", trackIds);
  if (matchErr) throw matchErr;

  const existingByKey = new Map<string, StoredMatchRow>();
  for (const row of existingMatches ?? []) {
    existingByKey.set(
      matchPairKey(
        row.user_a_id as string,
        row.user_b_id as string,
        row.track_id as string,
      ),
      row as StoredMatchRow,
    );
  }

  const peerIdSet = new Set<string>();
  for (const byUser of peerLatest.values()) {
    for (const uid of byUser.keys()) peerIdSet.add(uid);
  }

  let peersEligible = 0;
  if (peerIdSet.size > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id")
      .in("id", [...peerIdSet])
      .eq("matching_enabled", true);
    const enabled = new Set((profiles ?? []).map((p) => p.id as string));

    let matchCount = 0;

    for (const snapshot of snapshots) {
      const peers = peerLatest.get(snapshot.trackId);
      if (!peers) continue;

      const peersByRecency = [...peers.entries()]
        .sort(
          (a, b) => new Date(b[1]).getTime() - new Date(a[1]).getTime(),
        )
        .map(([id]) => id)
        .filter((id) => enabled.has(id))
        .slice(0, MAX_MATCH_SUGGESTIONS);

      peersEligible = Math.max(peersEligible, peersByRecency.length);

      for (const peerId of peersByRecency) {
        const peerPlayedAt = peers.get(peerId);
        if (!peerPlayedAt) continue;
        const [userA, userB] = orderedPair(userId, peerId);
        const expiry = establishmentExpiryFields(
          snapshot.playedAt,
          peerPlayedAt,
        );
        const key = matchPairKey(userA, userB, snapshot.trackId);
        const existing = existingByKey.get(key);

        if (existing?.status === "connected" || existing?.status === "declined") {
          continue;
        }

        if (existing?.status === "pending") {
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

        if (existing?.status === "expired") {
          if (
            !isNewSharedListen(
              existing.overlap_at,
              snapshot.playedAt,
              peerPlayedAt,
            )
          ) {
            continue;
          }
          const connectExpires = expiry.expires_at;
          if (isExpired(connectExpires)) continue;

          const { error: upErr } = await supabase
            .from("match_suggestions")
            .update({
              status: "pending",
              user_a_status: "pending",
              user_b_status: "pending",
              track_name: snapshot.trackName,
              artist_name: snapshot.artistName,
              album_art_url: snapshot.albumArtUrl,
              overlap_at: expiry.overlap_at,
              expires_at: connectExpires,
            })
            .eq("id", existing.id);
          if (!upErr) {
            matchCount += 1;
            existingByKey.set(key, {
              ...existing,
              status: "pending",
              user_a_status: "pending",
              user_b_status: "pending",
              overlap_at: expiry.overlap_at,
              expires_at: connectExpires,
            });
          }
          continue;
        }

        const { data: inserted, error: insertErr } = await supabase
          .from("match_suggestions")
          .insert({
            user_a_id: userA,
            user_b_id: userB,
            track_id: snapshot.trackId,
            track_name: snapshot.trackName,
            artist_name: snapshot.artistName,
            album_art_url: snapshot.albumArtUrl,
            ...expiry,
          })
          .select("id")
          .single();

        if (!insertErr && inserted) {
          matchCount += 1;
          existingByKey.set(key, {
            id: inserted.id as string,
            user_a_id: userA,
            user_b_id: userB,
            track_id: snapshot.trackId,
            status: "pending",
            overlap_at: expiry.overlap_at,
            expires_at: expiry.expires_at,
            user_a_status: "pending",
            user_b_status: "pending",
          });
        } else if (insertErr) {
          console.error("[match] insert failed", insertErr.code);
        }
      }
    }

    return { matchCount, peersEligible };
  }

  return { matchCount: 0, peersEligible: 0 };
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
  const trackId = normalizeSpotifyTrackId(snapshot.trackId);
  if (!trackId) return { matchCount: 0, peersEligible: 0 };
  return bulkFindAndCreateMatches(supabase, userId, [
    { ...snapshot, trackId },
  ]);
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

  const snapshots: ListeningSnapshot[] = [];
  const seen = new Set<string>();

  for (const row of myEvents ?? []) {
    const trackId = normalizeSpotifyTrackId(row.track_id as string);
    if (!trackId) continue;
    const playedAt = new Date(row.played_at as string);
    const key = listeningEventDedupeKey(trackId, playedAt);
    if (seen.has(key)) continue;
    seen.add(key);
    snapshots.push({
      trackId,
      trackName: row.track_name as string | null,
      artistName: row.artist_name as string | null,
      albumArtUrl: row.album_art_url as string | null,
      playedAt,
    });
  }

  await bulkFindAndCreateMatches(supabase, userId, snapshots);

  return { tracksProcessed: snapshots.length };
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