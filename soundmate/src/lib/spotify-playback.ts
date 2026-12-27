import { LISTENING_RETENTION_MS } from "@/lib/constants";
import {
  listeningEventDedupeKey,
  sameListeningPlay,
} from "@/lib/listening-event-keys";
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
  fetchedAtMs: number | null;
  estimatedPlayStart: Date | null;
};

export function estimatedPlayStartFromPlayer(
  fetchedAtMs: number | null,
  progressMs: number | null,
): Date | null {
  if (fetchedAtMs == null || progressMs == null) return null;
  if (!Number.isFinite(fetchedAtMs) || !Number.isFinite(progressMs)) return null;
  const start = fetchedAtMs - progressMs;
  return Number.isFinite(start) ? new Date(start) : null;
}

async function fetchCurrentlyPlayingPayload(
  accessToken: string,
): Promise<CurrentlyPlayingPayload> {
  const res = await fetch(`${SPOTIFY_API}/me/player/currently-playing`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const empty: CurrentlyPlayingPayload = {
    trackId: null,
    trackName: null,
    artistName: null,
    albumArtUrl: null,
    isPlaying: false,
    progressMs: null,
    fetchedAtMs: null,
    estimatedPlayStart: null,
  };

  if (res.status === 204 || res.status === 404 || !res.ok) {
    return empty;
  }

  const data = await res.json();
  const item = data?.item;
  if (!item?.id) {
    return empty;
  }

  const fetchedAtMs =
    typeof data.timestamp === "number" ? data.timestamp : Date.now();
  const progressMs =
    typeof data.progress_ms === "number" ? data.progress_ms : null;

  return {
    trackId: item.id,
    trackName: item.name ?? null,
    artistName: artistNames(item),
    albumArtUrl: item.album?.images?.[0]?.url ?? null,
    isPlaying: Boolean(data.is_playing),
    progressMs,
    fetchedAtMs,
    estimatedPlayStart: estimatedPlayStartFromPlayer(fetchedAtMs, progressMs),
  };
}

function snapshotFromHistoryAndPlayer(
  recent: ListeningHistoryItem[],
  current: CurrentlyPlayingPayload,
): PlaybackSnapshot {
  if (current.trackId) {
    const match = recent.find((r) => r.trackId === current.trackId);
    const playedAt =
      current.isPlaying && current.estimatedPlayStart
        ? current.estimatedPlayStart
        : (match?.playedAt ?? current.estimatedPlayStart);
    return {
      trackId: current.trackId,
      trackName: current.trackName,
      artistName: current.artistName,
      albumArtUrl: current.albumArtUrl,
      playedAt: playedAt ?? null,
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

function historyHasPlay(
  history: ListeningHistoryItem[],
  trackId: string,
  playedAt: Date,
): boolean {
  return history.some(
    (h) =>
      listeningEventDedupeKey(h.trackId, h.playedAt) ===
        listeningEventDedupeKey(trackId, playedAt) ||
      sameListeningPlay(h.trackId, h.playedAt, trackId, playedAt),
  );
}

/** History for ingest: official recently-played + live play estimate while is_playing. */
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

  if (
    current.isPlaying &&
    current.trackId &&
    current.estimatedPlayStart &&
    current.estimatedPlayStart.getTime() >= cutoff
  ) {
    const official = recent.find((r) => r.trackId === current.trackId);
    const reconciledToOfficial =
      official &&
      sameListeningPlay(
        current.trackId,
        official.playedAt,
        current.trackId,
        current.estimatedPlayStart,
      );

    if (!reconciledToOfficial) {
      const liveItem: ListeningHistoryItem = {
        trackId: current.trackId,
        trackName: current.trackName,
        artistName: current.artistName,
        albumArtUrl: current.albumArtUrl,
        playedAt: current.estimatedPlayStart,
      };
      if (!historyHasPlay(history, liveItem.trackId, liveItem.playedAt)) {
        const key = listeningEventDedupeKey(liveItem.trackId, liveItem.playedAt);
        if (!seen.has(key)) {
          seen.add(key);
          history.push(liveItem);
        }
      }
    }
  }

  history.sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime());
  return history;
}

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

export async function fetchCurrentlyPlaying(
  accessToken: string,
): Promise<PlaybackSnapshot> {
  const { snapshot } = await fetchSpotifyPlaybackBundle(accessToken);
  return snapshot;
}

export async function fetchListeningHistoryForMatching(
  accessToken: string,
): Promise<{ history: ListeningHistoryItem[]; snapshot: PlaybackSnapshot }> {
  return fetchSpotifyPlaybackBundle(accessToken);
}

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