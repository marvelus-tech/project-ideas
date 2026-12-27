import { LISTENING_RETENTION_MS } from "@/lib/constants";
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

function rowKey(trackId: string, playedAt: Date): string {
  return `${trackId}\0${playedAt.toISOString()}`;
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

export async function fetchCurrentlyPlaying(
  accessToken: string,
): Promise<PlaybackSnapshot> {
  const res = await fetch(`${SPOTIFY_API}/me/player/currently-playing`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 204 || res.status === 404) {
    const recent = await fetchRecentlyPlayedTracks(accessToken, 1);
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

  if (!res.ok) {
    return {
      trackId: null,
      trackName: null,
      artistName: null,
      albumArtUrl: null,
      playedAt: null,
      isPlaying: false,
    };
  }

  const data = await res.json();
  const item = data?.item;
  if (!item?.id) {
    const recent = await fetchRecentlyPlayedTracks(accessToken, 1);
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

  const isPlaying = Boolean(data.is_playing);
  return {
    trackId: item.id,
    trackName: item.name ?? null,
    artistName: artistNames(item),
    albumArtUrl: item.album?.images?.[0]?.url ?? null,
    playedAt: isPlaying ? new Date() : null,
    isPlaying,
  };
}

/**
 * Importable plays for matching: up to 50 recent rows in the last 24h, plus
 * the actively playing track when Spotify reports is_playing (paused skips current).
 */
export async function fetchListeningHistoryForMatching(
  accessToken: string,
  windowMs = LISTENING_RETENTION_MS,
): Promise<{ history: ListeningHistoryItem[]; snapshot: PlaybackSnapshot }> {
  const cutoff = Date.now() - windowMs;
  const seen = new Set<string>();
  const history: ListeningHistoryItem[] = [];

  const recent = await fetchRecentlyPlayedTracks(accessToken, 50);
  for (const item of recent) {
    if (item.playedAt.getTime() < cutoff) continue;
    const key = rowKey(item.trackId, item.playedAt);
    if (seen.has(key)) continue;
    seen.add(key);
    history.push(item);
  }

  const snapshot = await fetchCurrentlyPlaying(accessToken);
  if (
    snapshot.isPlaying &&
    snapshot.trackId &&
    snapshot.playedAt &&
    snapshot.playedAt.getTime() >= cutoff
  ) {
    const key = rowKey(snapshot.trackId, snapshot.playedAt);
    if (!seen.has(key)) {
      seen.add(key);
      history.push({
        trackId: snapshot.trackId,
        trackName: snapshot.trackName,
        artistName: snapshot.artistName,
        albumArtUrl: snapshot.albumArtUrl,
        playedAt: snapshot.playedAt,
      });
    }
  }

  history.sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime());

  if (!snapshot.trackId || !snapshot.playedAt) {
    const first = history[0];
    if (first) {
      return {
        history,
        snapshot: {
          trackId: first.trackId,
          trackName: first.trackName,
          artistName: first.artistName,
          albumArtUrl: first.albumArtUrl,
          playedAt: first.playedAt,
          isPlaying: snapshot.isPlaying,
        },
      };
    }
  } else if (!snapshot.isPlaying && snapshot.trackId) {
    const first = history[0];
    if (first) {
      return {
        history,
        snapshot: {
          trackId: first.trackId,
          trackName: first.trackName,
          artistName: first.artistName,
          albumArtUrl: first.albumArtUrl,
          playedAt: first.playedAt,
          isPlaying: false,
        },
      };
    }
  }

  return { history, snapshot };
}