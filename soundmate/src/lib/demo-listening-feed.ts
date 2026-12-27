import type { ListeningFeedItem } from "@/lib/listening-feed";
import { EXAMPLE_TRACK_ART } from "@/lib/example-fixtures";

function item(
  id: string,
  trackId: string,
  trackName: string,
  artistName: string,
  albumArtUrl: string,
  playedAt: string,
  sharedMatch: boolean,
): ListeningFeedItem {
  return {
    trackId,
    trackName,
    artistName,
    albumArtUrl,
    playedAt,
    lastSeenAt: playedAt,
    playCount: 1,
    sharedMatch,
    viewerAlsoPlayed: sharedMatch,
    spotifyUrl: "",
  };
}

export const exampleListeningFeedItems: ListeningFeedItem[] = [
  item(
    "ex-listen-1",
    "example-midnight",
    "Midnight Drive",
    "Static Bloom",
    EXAMPLE_TRACK_ART.midnight,
    new Date(Date.now() - 3_600_000 * 6).toISOString(),
    true,
  ),
  item(
    "ex-listen-2",
    "example-glasshouse",
    "Glasshouse",
    "Mira Vale",
    EXAMPLE_TRACK_ART.glasshouse,
    new Date(Date.now() - 3_600_000 * 8).toISOString(),
    false,
  ),
  item(
    "ex-listen-3",
    "example-papersun",
    "Paper Sun",
    "Lumen Drift",
    EXAMPLE_TRACK_ART.papersun,
    new Date(Date.now() - 3_600_000 * 10).toISOString(),
    false,
  ),
];