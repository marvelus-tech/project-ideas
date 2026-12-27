import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  mergeRecentPlaybackForIngest,
  type ListeningHistoryItem,
} from "@/lib/spotify-playback";

const NOW = Date.parse("2026-12-27T12:00:00.000Z");

describe("mergeRecentPlaybackForIngest", () => {
  it("does not invent a new row with wall-clock now while playing", () => {
    const recent: ListeningHistoryItem[] = [
      {
        trackId: "a",
        trackName: "A",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: new Date(NOW - 3_600_000),
      },
      {
        trackId: "b",
        trackName: "B",
        artistName: "Artist",
        albumArtUrl: null,
        playedAt: new Date(NOW - 7_200_000),
      },
    ];

    const history = mergeRecentPlaybackForIngest(
      recent,
      {
        trackId: "c",
        trackName: "C",
        artistName: "Artist",
        albumArtUrl: null,
        isPlaying: true,
        progressMs: 1000,
      },
      NOW,
    );

    assert.equal(history.length, 2);
    assert.ok(!history.some((h) => h.trackId === "c"));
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
      },
      NOW,
    );

    assert.equal(history.length, 1);
    assert.equal(history[0]!.playedAt.getTime(), played.getTime());
  });

  it("keeps distinct plays across polls (no duplicate timestamps)", () => {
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
        isPlaying: true,
        progressMs: 0,
      },
      NOW,
    );

    assert.equal(history.length, 2);
  });
});