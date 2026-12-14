/** Canonical Spotify track id for matching (strip URI wrappers). */
export function normalizeSpotifyTrackId(id: string | null | undefined): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  const uri = trimmed.match(/spotify:track:([a-zA-Z0-9]+)/i);
  if (uri) return uri[1];
  return trimmed;
}