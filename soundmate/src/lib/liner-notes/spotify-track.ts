const SPOTIFY_API = "https://api.spotify.com/v1";

export type SpotifyTrackMeta = {
  id: string;
  name: string;
  artist: string;
  isrc: string | null;
};

export async function fetchSpotifyTrackMeta(
  accessToken: string,
  trackId: string,
): Promise<SpotifyTrackMeta | null> {
  const res = await fetch(`${SPOTIFY_API}/tracks/${encodeURIComponent(trackId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    id?: string;
    name?: string;
    artists?: { name: string }[];
    external_ids?: { isrc?: string };
  };
  if (!data.id || !data.name) return null;
  const artist = (data.artists ?? []).map((a) => a.name).join(", ");
  return {
    id: data.id,
    name: data.name,
    artist: artist || "Unknown artist",
    isrc: data.external_ids?.isrc ?? null,
  };
}