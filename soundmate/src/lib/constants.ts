export const MATCH_WINDOW_MINUTES = Number(
  process.env.MATCH_WINDOW_MINUTES ?? 45,
);
export const MAX_MATCH_SUGGESTIONS = Number(
  process.env.MAX_MATCH_SUGGESTIONS ?? 5,
);

export const SPOTIFY_SCOPES = [
  "user-read-currently-playing",
  "user-read-playback-state",
  "user-read-recently-played",
].join(" ");

export const SESSION_COOKIE = "soundmate_session";