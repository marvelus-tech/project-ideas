import { LISTENING_RETENTION_MS } from "@/lib/constants";
import { listeningEventDedupeKey } from "@/lib/listening-event-keys";
import type { PlaybackSnapshot } from "@/lib/spotify";

const SPOTIFY_API = "https://api.spotify.com/v1";

export type ListeningHistoryItem = {
  trackId: string;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  playedAt: Date;
};

function artistNames(track: {
  artists?: { name: string }[];
}): string | null {
  const names = (track.artists ?? []).map((a) => a.name).join(", ");
  return names || null;
}

/** Recently-played up to `limit` (max 50), newest first. */
export async function fetchRecentlyPlayedTracks(
  accessToken: string,
  limit = 50,
): Promise<ListeningHistoryItem[]> {
  const res = await fetch(
    `${SPOTIFY_API}/me/player/recently-played?limit=${Math.min(50, limit)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!res.ok) return [];

  const data = (await res.json()) as {
    items?: {
      played_at?: string;
      track?: {
        id?: string;
        name?: string;
        artists?: { name: string }[];
        album?: { images?: { url: string }[] };
      };
    }[];
  };

  const out: ListeningHistoryItem[] = [];
  for (const item of data.items ?? []) {
    const track = item.track;
    const playedAtRaw = item.played_at;
    if (!track?.id || !playedAtRaw) continue;
    out.push({
      trackId: track.id,
      trackName: track.name ?? null,
      artistName: artistNames(track),
      albumArtUrl: track.album?.images?.[0]?.url ?? null,
      playedAt: new Date(playedAtRaw),
    });
  }
  return out;
}

export type CurrentlyPlayingPayload = {
  trackId: string | null;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  isPlaying: boolean;
  progressMs: number | null;
};

async function fetchCurrentlyPlayingPayload(
  accessToken: string,
): Promise<CurrentlyPlayingPayload> {
  const res = await fetch(`${SPOTIFY_API}/me/player/currently-playing`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 204 || res.status === 404 || !res.ok) {
    return {
      trackId: null,
      trackName: null,
      artistName: null,
      albumArtUrl: null,
      isPlaying: false,
      progressMs: null,
    };
  }

  const data = await res.json();
  const item = data?.item;
  if (!item?.id) {
    return {
      trackId: null,
      trackName: null,
      artistName: null,
      albumArtUrl: null,
      isPlaying: false,
      progressMs: null,
    };
  }

  return {
    trackId: item.id,
    trackName: item.name ?? null,
    artistName: artistNames(item),
    albumArtUrl: item.album?.images?.[0]?.url ?? null,
    isPlaying: Boolean(data.is_playing),
    progressMs: typeof data.progress_ms === "number" ? data.progress_ms : null,
  };
}

function snapshotFromHistoryAndPlayer(
  recent: ListeningHistoryItem[],
  current: CurrentlyPlayingPayload,
): PlaybackSnapshot {
  if (current.trackId) {
    const match = recent.find((r) => r.trackId === current.trackId);
    return {
      trackId: current.trackId,
      trackName: current.trackName,
      artistName: current.artistName,
      albumArtUrl: current.albumArtUrl,
      playedAt: match?.playedAt ?? null,
      isPlaying: current.isPlaying,
    };
  }
  const first = recent[0];
  if (!first) {
    return {
      trackId: null,
      trackName: null,
      artistName: null,
      albumArtUrl: null,
      playedAt: null,
      isPlaying: false,
    };
  }
  return {
    trackId: first.trackId,
    trackName: first.trackName,
    artistName: first.artistName,
    albumArtUrl: first.albumArtUrl,
    playedAt: first.playedAt,
    isPlaying: false,
  };
}

/** History rows for ingest: Spotify played_at only (never wall-clock now). */
export function mergeRecentPlaybackForIngest(
  recent: ListeningHistoryItem[],
  current: CurrentlyPlayingPayload,
  nowMs = Date.now(),
  windowMs = LISTENING_RETENTION_MS,
): ListeningHistoryItem[] {
  const cutoff = nowMs - windowMs;
  const seen = new Set<string>();
  const history: ListeningHistoryItem[] = [];

  for (const item of recent) {
    if (item.playedAt.getTime() < cutoff) continue;
    const key = listeningEventDedupeKey(item.trackId, item.playedAt);
    if (seen.has(key)) continue;
    seen.add(key);
    history.push(item);
  }

  if (current.isPlaying && current.trackId) {
    const inWindow = history.some((h) => h.trackId === current.trackId);
    if (!inWindow) {
      const newest = recent.find((r) => r.trackId === current.trackId);
      if (newest && newest.playedAt.getTime() >= cutoff) {
        const key = listeningEventDedupeKey(newest.trackId, newest.playedAt);
        if (!seen.has(key)) {
          seen.add(key);
          history.push(newest);
        }
      }
    }
  }

  history.sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime());
  return history;
}

/**
 * One parallel Spotify round-trip for ingest: recently-played (history) + now playing (UI).
 * History uses only Spotify played_at timestamps (no synthetic "now" rows).
 */
export async function fetchSpotifyPlaybackBundle(accessToken: string): Promise<{
  history: ListeningHistoryItem[];
  snapshot: PlaybackSnapshot;
}> {
  const [recent, current] = await Promise.all([
    fetchRecentlyPlayedTracks(accessToken, 50),
    fetchCurrentlyPlayingPayload(accessToken),
  ]);

  const history = mergeRecentPlaybackForIngest(recent, current);

  return {
    history,
    snapshot: snapshotFromHistoryAndPlayer(recent, current),
  };
}

/** @deprecated Use fetchSpotifyPlaybackBundle */
export async function fetchCurrentlyPlaying(
  accessToken: string,
): Promise<PlaybackSnapshot> {
  const { snapshot } = await fetchSpotifyPlaybackBundle(accessToken);
  return snapshot;
}

/** @deprecated Use fetchSpotifyPlaybackBundle */
export async function fetchListeningHistoryForMatching(
  accessToken: string,
): Promise<{ history: ListeningHistoryItem[]; snapshot: PlaybackSnapshot }> {
  return fetchSpotifyPlaybackBundle(accessToken);
}

/** Lightweight poll: current player state only (one Spotify request). */
export async function fetchPlaybackSnapshotLight(
  accessToken: string,
  recentFallback?: ListeningHistoryItem[],
): Promise<PlaybackSnapshot> {
  const current = await fetchCurrentlyPlayingPayload(accessToken);
  const recent =
    recentFallback ??
    (current.trackId ? [] : await fetchRecentlyPlayedTracks(accessToken, 1));
  return snapshotFromHistoryAndPlayer(recent, current);
}