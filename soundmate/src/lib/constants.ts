export const MAX_MATCH_SUGGESTIONS = Number(
  process.env.MAX_MATCH_SUGGESTIONS ?? 5,
);

/** Default: last 24 hours (shared mood in the same day). Override with env. */
function matchWindowMs(): number {
  if (process.env.MATCH_WINDOW_MINUTES) {
    return Number(process.env.MATCH_WINDOW_MINUTES) * 60 * 1000;
  }
  const hours = Number(process.env.MATCH_WINDOW_HOURS ?? 24);
  return hours * 60 * 60 * 1000;
}

export const MATCH_WINDOW_MS = matchWindowMs();
export const MATCH_WINDOW_HOURS = MATCH_WINDOW_MS / (60 * 60 * 1000);

export const SPOTIFY_SCOPES = [
  "user-read-currently-playing",
  "user-read-playback-state",
  "user-read-recently-played",
].join(" ");

export const SESSION_COOKIE = "soundmate_session";