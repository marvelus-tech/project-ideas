import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPersonal24hSummary } from "@/lib/personal-listening-summary";

describe("buildPersonal24hSummary", () => {
  it("returns empty state with no events", () => {
    const s = buildPersonal24hSummary({
      events: [],
      linerYearsByTrack: new Map(),
      nearMissCount: 2,
    });
    assert.equal(s.hasPlays, false);
    assert.equal(s.pulse.nearMissCount, 2);
    assert.equal(s.mostReplayed, null);
  });

  it("picks highest play count", () => {
    const s = buildPersonal24hSummary({
      events: [
        {
          track_id: "a",
          track_name: "A",
          artist_name: "One",
          album_art_url: null,
          played_at: "2025-01-01T12:00:00Z",
        },
        {
          track_id: "a",
          track_name: "A",
          artist_name: "One",
          album_art_url: null,
          played_at: "2025-01-01T11:00:00Z",
        },
        {
          track_id: "b",
          track_name: "B",
          artist_name: "Two",
          album_art_url: null,
          played_at: "2025-01-01T10:00:00Z",
        },
      ],
      linerYearsByTrack: new Map([
        ["a", 2016],
        ["b", 2020],
      ]),
      nearMissCount: 0,
    });
    assert.equal(s.mostReplayed?.trackId, "a");
    assert.equal(s.mostReplayed?.playCount, 2);
    assert.equal(s.pulse.totalTracks, 2);
    assert.equal(s.pulse.uniqueArtists, 2);
    assert.deepEqual(s.eraSpan, { oldestYear: 2016, newestYear: 2020 });
  });
});