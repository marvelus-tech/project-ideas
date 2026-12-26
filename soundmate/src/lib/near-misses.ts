import { createHmac, timingSafeEqual } from "node:crypto";
import { NEAR_MISS_WINDOW_MS } from "@/lib/near-miss-constants";
import { orderedPair } from "@/lib/matching";
import { establishmentExpiryFields } from "@/lib/match-expiry";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { windowStartIso } from "@/lib/listening-feed";
import type { SupabaseClient } from "@supabase/supabase-js";

export type NearMissCandidate = {
  peerId: string;
  trackId: string;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  myPlayedAt: string;
  peerPlayedAt: string;
  minutesApart: number;
  peerAfterViewer: boolean;
};

export function minutesBetween(aIso: string, bIso: string): number {
  const diff = Math.abs(
    new Date(aIso).getTime() - new Date(bIso).getTime(),
  );
  return Math.round(diff / 60_000);
}

export function isWithinNearMissWindow(
  myPlayedAt: string,
  peerPlayedAt: string,
): boolean {
  const diff = Math.abs(
    new Date(myPlayedAt).getTime() - new Date(peerPlayedAt).getTime(),
  );
  return diff <= NEAR_MISS_WINDOW_MS;
}

/** Pure filter for unit tests. */
export function pairQualifiesAsNearMiss(input: {
  myUserId: string;
  peerUserId: string;
  trackId: string;
  myPlayedAt: string;
  peerPlayedAt: string;
  excludedPairs: Set<string>;
  dismissedKeys: Set<string>;
}): boolean {
  if (input.myUserId === input.peerUserId) return false;
  const trackId = normalizeSpotifyTrackId(input.trackId);
  if (!trackId) return false;
  if (!isWithinNearMissWindow(input.myPlayedAt, input.peerPlayedAt))
    return false;
  const pairKey = pairTrackKey(input.myUserId, input.peerUserId, trackId);
  if (input.excludedPairs.has(pairKey)) return false;
  if (input.dismissedKeys.has(pairKey)) return false;
  return true;
}

export function pairTrackKey(
  userA: string,
  userB: string,
  trackId: string,
): string {
  const [a, b] = orderedPair(userA, userB);
  return `${a}:${b}:${trackId}`;
}

export function encodeNearMissToken(
  userId: string,
  peerId: string,
  trackId: string,
  secret: string,
): string {
  const payload = `${userId}|${peerId}|${trackId}`;
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  const body = Buffer.from(payload, "utf8").toString("base64url");
  return `${body}.${sig}`;
}

export function decodeNearMissToken(
  token: string,
  secret: string,
): { userId: string; peerId: string; trackId: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  let payload: string;
  try {
    payload = Buffer.from(body!, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  try {
    const a = Buffer.from(sig!);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  const segs = payload.split("|");
  if (segs.length !== 3) return null;
  const [userId, peerId, trackId] = segs;
  if (!userId || !peerId || !trackId) return null;
  return { userId, peerId, trackId: normalizeSpotifyTrackId(trackId) ?? trackId };
}

export function isMissingNearMissDismissalsTable(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("near_miss_dismissals") && msg.includes("does not exist");
}

type ListeningRow = {
  user_id: string;
  track_id: string;
  track_name: string | null;
  artist_name: string | null;
  album_art_url: string | null;
  played_at: string;
};

export async function findNearMissCandidates(
  supabase: SupabaseClient,
  userId: string,
  now = Date.now(),
): Promise<NearMissCandidate[]> {
  const windowStart = windowStartIso(now);
  const nowIso = new Date(now).toISOString();

  const { data: myEvents, error: myErr } = await supabase
    .from("listening_events")
    .select(
      "user_id, track_id, track_name, artist_name, album_art_url, played_at",
    )
    .eq("user_id", userId)
    .gte("played_at", windowStart)
    .gt("expires_at", nowIso)
    .order("played_at", { ascending: false })
    .limit(200);
  if (myErr) throw myErr;
  if (!myEvents?.length) return [];

  const myLatestByTrack = new Map<string, ListeningRow>();
  for (const row of myEvents as ListeningRow[]) {
    const tid = normalizeSpotifyTrackId(row.track_id);
    if (!tid || myLatestByTrack.has(tid)) continue;
    myLatestByTrack.set(tid, { ...row, track_id: tid });
  }

  const trackIds = [...myLatestByTrack.keys()];
  if (trackIds.length === 0) return [];

  const { data: peerEvents, error: peerErr } = await supabase
    .from("listening_events")
    .select(
      "user_id, track_id, track_name, artist_name, album_art_url, played_at",
    )
    .in("track_id", trackIds)
    .neq("user_id", userId)
    .gte("played_at", windowStart)
    .gt("expires_at", nowIso)
    .order("played_at", { ascending: false })
    .limit(800);
  if (peerErr) throw peerErr;

  const peerLatest = new Map<string, ListeningRow>();
  for (const row of (peerEvents ?? []) as ListeningRow[]) {
    const tid = normalizeSpotifyTrackId(row.track_id);
    if (!tid) continue;
    const key = `${row.user_id}:${tid}`;
    if (!peerLatest.has(key)) {
      peerLatest.set(key, { ...row, track_id: tid });
    }
  }

  const peerIds = new Set<string>();
  for (const key of peerLatest.keys()) {
    peerIds.add(key.split(":")[0]!);
  }

  if (peerIds.size === 0) return [];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id")
    .in("id", [...peerIds])
    .eq("matching_enabled", true);
  const enabledPeers = new Set((profiles ?? []).map((p) => p.id as string));

  const excluded = await loadExcludedPairTrackKeys(
    supabase,
    userId,
    [...peerIds],
    trackIds,
  );

  const dismissed = await loadDismissedKeys(supabase, userId);

  const out: NearMissCandidate[] = [];
  const seenPairTrack = new Set<string>();

  for (const [trackId, myRow] of myLatestByTrack) {
    for (const peerId of peerIds) {
      if (!enabledPeers.has(peerId)) continue;
      const peerRow = peerLatest.get(`${peerId}:${trackId}`);
      if (!peerRow) continue;
      if (
        !pairQualifiesAsNearMiss({
          myUserId: userId,
          peerUserId: peerId,
          trackId,
          myPlayedAt: myRow.played_at,
          peerPlayedAt: peerRow.played_at,
          excludedPairs: excluded,
          dismissedKeys: dismissed,
        })
      ) {
        continue;
      }
      const dedupe = pairTrackKey(userId, peerId, trackId);
      if (seenPairTrack.has(dedupe)) continue;
      seenPairTrack.add(dedupe);

      const peerAfter =
        new Date(peerRow.played_at).getTime() >
        new Date(myRow.played_at).getTime();

      out.push({
        peerId,
        trackId,
        trackName: peerRow.track_name ?? myRow.track_name,
        artistName: peerRow.artist_name ?? myRow.artist_name,
        albumArtUrl: peerRow.album_art_url ?? myRow.album_art_url,
        myPlayedAt: myRow.played_at,
        peerPlayedAt: peerRow.played_at,
        minutesApart: minutesBetween(myRow.played_at, peerRow.played_at),
        peerAfterViewer: peerAfter,
      });
    }
  }

  return out.sort((a, b) => a.minutesApart - b.minutesApart).slice(0, 10);
}

async function loadExcludedPairTrackKeys(
  supabase: SupabaseClient,
  userId: string,
  peerIds: string[],
  trackIds: string[],
): Promise<Set<string>> {
  const excluded = new Set<string>();
  if (peerIds.length === 0) return excluded;

  const { data: connections } = await supabase
    .from("connections")
    .select("user_a_id, user_b_id, active")
    .eq("active", true)
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`);
  const peerSet = new Set(peerIds);
  for (const c of connections ?? []) {
    const peer =
      c.user_a_id === userId ? (c.user_b_id as string) : (c.user_a_id as string);
    if (!peerSet.has(peer)) continue;
    for (const tid of trackIds) {
      excluded.add(pairTrackKey(userId, peer, tid));
    }
  }

  const { data: matches } = await supabase
    .from("match_suggestions")
    .select("user_a_id, user_b_id, track_id, status")
    .in("track_id", trackIds)
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
    .in("status", ["pending", "connected"]);

  for (const m of matches ?? []) {
    const peer =
      m.user_a_id === userId ? m.user_b_id : m.user_a_id;
    excluded.add(
      pairTrackKey(userId, peer as string, m.track_id as string),
    );
  }

  return excluded;
}

async function loadDismissedKeys(
  supabase: SupabaseClient,
  userId: string,
): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("near_miss_dismissals")
    .select("peer_id, track_id")
    .eq("user_id", userId);
  if (error) {
    if (isMissingNearMissDismissalsTable(error)) return new Set();
    throw error;
  }
  const keys = new Set<string>();
  for (const row of data ?? []) {
    keys.add(
      pairTrackKey(userId, row.peer_id as string, row.track_id as string),
    );
  }
  return keys;
}

export async function connectNearMiss(
  supabase: SupabaseClient,
  userId: string,
  candidate: NearMissCandidate,
) {
  const trackId = normalizeSpotifyTrackId(candidate.trackId);
  if (!trackId) throw new Error("Invalid track");

  const [userA, userB] = orderedPair(userId, candidate.peerId);
  const expiry = establishmentExpiryFields(
    candidate.myPlayedAt,
    candidate.peerPlayedAt,
  );

  const { data: existing } = await supabase
    .from("match_suggestions")
    .select("id, status")
    .eq("user_a_id", userA)
    .eq("user_b_id", userB)
    .eq("track_id", trackId)
    .maybeSingle();

  let matchId = existing?.id as string | undefined;

  if (!existing) {
    const { data: inserted, error } = await supabase
      .from("match_suggestions")
      .insert({
        user_a_id: userA,
        user_b_id: userB,
        track_id: trackId,
        track_name: candidate.trackName,
        artist_name: candidate.artistName,
        album_art_url: candidate.albumArtUrl,
        ...expiry,
      })
      .select("id")
      .single();
    if (error) throw error;
    matchId = inserted.id;
  } else if (existing.status === "declined" || existing.status === "expired") {
    const { data: revived, error } = await supabase
      .from("match_suggestions")
      .update({
        status: "pending",
        user_a_status: "pending",
        user_b_status: "pending",
        track_name: candidate.trackName,
        artist_name: candidate.artistName,
        album_art_url: candidate.albumArtUrl,
        ...expiry,
      })
      .eq("id", existing.id)
      .select("id")
      .single();
    if (error) throw error;
    matchId = revived.id;
  }

  if (!matchId) throw new Error("Could not create match");

  const { respondToMatch } = await import("@/lib/matching");
  return respondToMatch(supabase, userId, matchId, "accept");
}