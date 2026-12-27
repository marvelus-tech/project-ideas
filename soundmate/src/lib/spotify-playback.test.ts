import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  estimatedPlayStartFromPlayer,
  mergeRecentPlaybackForIngest,
  type ListeningHistoryItem,
} from "@/lib/spotify-playback";

const NOW = Date.parse("2026-12-27T12:00:00.000Z");

describe("mergeRecentPlaybackForIngest", () => {
  it("adds live play estimate while is_playing before recently-played lists it", () => {
    const recent: ListeningHistoryItem[] = [
      {
        trackId: "a",
        trackName: "A",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: new Date(NOW - 3_600_000),
      },
    ];
    const fetchedAt = NOW;
    const progressMs = 45_000;
    const estimate = estimatedPlayStartFromPlayer(fetchedAt, progressMs)!;

    const history = mergeRecentPlaybackForIngest(
      recent,
      {
        trackId: "live",
        trackName: "Live",
        artistName: "Artist",
        albumArtUrl: null,
        isPlaying: true,
        progressMs,
        fetchedAtMs: fetchedAt,
        estimatedPlayStart: estimate,
      },
      NOW,
    );

    assert.ok(history.some((h) => h.trackId === "live"));
    assert.equal(
      history.find((h) => h.trackId === "live")!.playedAt.getTime(),
      estimate.getTime(),
    );
  });

  it("reuses recently-played timestamp for the active track", () => {
    const played = new Date(NOW - 120_000);
    const recent: ListeningHistoryItem[] = [
      {
        trackId: "live",
        trackName: "Live",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: played,
      },
    ];

    const history = mergeRecentPlaybackForIngest(
      recent,
      {
        trackId: "live",
        trackName: "Live",
        artistName: "Artist",
        albumArtUrl: null,
        isPlaying: true,
        progressMs: 60_000,
        fetchedAtMs: NOW,
        estimatedPlayStart: estimatedPlayStartFromPlayer(NOW, 60_000),
      },
      NOW,
    );

    assert.equal(history.length, 1);
    assert.equal(history[0]!.playedAt.getTime(), played.getTime());
  });

  it("keeps distinct replays of the same track in one day", () => {
    const t1 = new Date(NOW - 3_600_000);
    const t2 = new Date(NOW - 7_200_000);
    const recent: ListeningHistoryItem[] = [
      {
        trackId: "same",
        trackName: "Same",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: t1,
      },
      {
        trackId: "same",
        trackName: "Same",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: t2,
      },
    ];

    const history = mergeRecentPlaybackForIngest(
      recent,
      {
        trackId: "same",
        trackName: "Same",
        artistName: "Artist",
        albumArtUrl: null,
        isPlaying: false,
        progressMs: 0,
        fetchedAtMs: NOW,
        estimatedPlayStart: estimatedPlayStartFromPlayer(NOW, 0),
      },
      NOW,
    );

    assert.equal(history.length, 2);
  });
});