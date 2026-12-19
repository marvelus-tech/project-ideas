import { SPOTIFY_SCOPES } from "@/lib/constants";

const SPOTIFY_AUTH = "https://accounts.spotify.com/authorize";
const SPOTIFY_TOKEN = "https://accounts.spotify.com/api/token";
const SPOTIFY_API = "https://api.spotify.com/v1";

export type SpotifyTokens = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

export type PlaybackSnapshot = {
  trackId: string | null;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  playedAt: Date | null;
  isPlaying: boolean;
};

function requireSpotifyConfig(redirectUriOverride?: string) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const redirectUri =
    redirectUriOverride ?? process.env.SPOTIFY_REDIRECT_URI ?? "";
  if (!clientId || !redirectUri) {
    throw new Error("Spotify OAuth is not configured");
  }
  return { clientId, redirectUri };
}

export function spotifyAuthorizeUrl(state: string, redirectUriOverride?: string) {
  const { clientId, redirectUri } = requireSpotifyConfig(redirectUriOverride);
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SPOTIFY_SCOPES,
    redirect_uri: redirectUri,
    state,
  });
  return `${SPOTIFY_AUTH}?${params.toString()}`;
}

export async function exchangeCodeForTokens(
  code: string,
  redirectUriOverride?: string,
): Promise<SpotifyTokens> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri =
    redirectUriOverride ?? process.env.SPOTIFY_REDIRECT_URI ?? "";
  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Spotify OAuth is not configured");
  }
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(SPOTIFY_TOKEN, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!res.ok) {
    throw new Error(`Spotify token exchange failed: ${res.status}`);
  }
  return res.json();
}

export async function refreshAccessToken(refreshToken: string): Promise<SpotifyTokens> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Spotify OAuth is not configured");
  }
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(SPOTIFY_TOKEN, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) {
    throw new Error(`Spotify token refresh failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchSpotifyProfile(accessToken: string) {
  const res = await fetch(`${SPOTIFY_API}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Failed to fetch Spotify profile");
  return res.json() as Promise<{
    id: string;
    display_name: string | null;
    country?: string;
    images: { url: string }[];
  }>;
}

export async function fetchPlaybackSnapshot(
  accessToken: string,
): Promise<PlaybackSnapshot> {
  const res = await fetch(`${SPOTIFY_API}/me/player/currently-playing`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 204 || res.status === 404) {
    const recent = await fetchRecentlyPlayed(accessToken);
    return recent;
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
    return fetchRecentlyPlayed(accessToken);
  }

  const artists = (item.artists ?? []).map((a: { name: string }) => a.name).join(", ");
  return {
    trackId: item.id,
    trackName: item.name ?? null,
    artistName: artists || null,
    albumArtUrl: item.album?.images?.[0]?.url ?? null,
    playedAt: new Date(),
    isPlaying: Boolean(data.is_playing),
  };
}

export type SpotifyAudioFeatures = {
  energy: number;
  valence: number;
  tempo: number;
  danceability: number;
  acousticness: number;
};

export async function fetchTrackAudioFeatures(
  accessToken: string,
  trackId: string,
): Promise<SpotifyAudioFeatures | null> {
  const res = await fetch(`${SPOTIFY_API}/audio-features/${trackId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || typeof data.energy !== "number") return null;
  return {
    energy: data.energy,
    valence: data.valence,
    tempo: data.tempo,
    danceability: data.danceability,
    acousticness: data.acousticness,
  };
}

async function fetchRecentlyPlayed(accessToken: string): Promise<PlaybackSnapshot> {
  const res = await fetch(`${SPOTIFY_API}/me/player/recently-played?limit=1`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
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
  const track = data?.items?.[0]?.track;
  const playedAt = data?.items?.[0]?.played_at;
  if (!track?.id) {
    return {
      trackId: null,
      trackName: null,
      artistName: null,
      albumArtUrl: null,
      playedAt: null,
      isPlaying: false,
    };
  }
  const artists = (track.artists ?? []).map((a: { name: string }) => a.name).join(", ");
  return {
    trackId: track.id,
    trackName: track.name ?? null,
    artistName: artists || null,
    albumArtUrl: track.album?.images?.[0]?.url ?? null,
    playedAt: playedAt ? new Date(playedAt) : null,
    isPlaying: false,
  };
}