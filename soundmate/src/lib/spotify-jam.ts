export const SPOTIFY_JAM_STEPS = [
  "Both listeners need Spotify Premium for Jam.",
  "Open the shared track in the Spotify app (button below).",
  "Tap the speaker icon on the now-playing screen, then Start a Jam.",
  "Share the Jam invite link in this chat so your match can join.",
  "Hit play in Spotify. Keep this video open in the browser for face-to-face.",
] as const;

export function spotifyTrackWebUrl(trackId: string): string {
  const id = trackId.replace(/^spotify:track:/i, "").trim();
  return `https://open.spotify.com/track/${id}`;
}

export function spotifyTrackDeepLink(trackId: string): string {
  const id = trackId.replace(/^spotify:track:/i, "").trim();
  return `spotify:track:${id}`;
}

export function spotifyJamHowToCopyText(trackName: string | null): string {
  const title = trackName?.trim() ? `"${trackName}"` : "our shared track";
  return [
    "Listen together in Spotify Jam",
    "",
    ...SPOTIFY_JAM_STEPS.map((s, i) => `${i + 1}. ${s}`),
    "",
    `We're syncing on ${title} — audio stays in Spotify; video stays in Syncdify.`,
  ].join("\n");
}