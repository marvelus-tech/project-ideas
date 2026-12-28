import { SPOTIFY_SCOPES } from "@/lib/constants";
import { fetchCurrentlyPlaying } from "@/lib/spotify-playback";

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
  return fetchCurrentlyPlaying(accessToken);
}