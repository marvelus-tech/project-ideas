import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  collapseListeningRuns,
  dedupeExactListeningRows,
  enrichListeningItems,
  paginateCollapsedItems,
  peerSharingVisible,
} from "@/lib/listening-feed";

describe("listening-feed", () => {
  it("dedupes identical track_id and played_at", () => {
    const rows = [
      {
        track_id: "a",
        track_name: "T",
        artist_name: "A",
        album_art_url: null,
        played_at: "2026-12-25T10:00:00.000Z",
      },
      {
        track_id: "a",
        track_name: "T",
        artist_name: "A",
        album_art_url: null,
        played_at: "2026-12-25T10:00:00.000Z",
      },
    ];
    assert.equal(dedupeExactListeningRows(rows).length, 1);
  });

  it("collapses consecutive same track into one run with playCount", () => {
    const rows = [
      {
        track_id: "a",
        track_name: "T",
        artist_name: "A",
        album_art_url: null,
        played_at: "2026-12-25T12:00:00.000Z",
      },
      {
        track_id: "a",
        track_name: "T",
        artist_name: "A",
        album_art_url: null,
        played_at: "2026-12-25T11:00:00.000Z",
      },
      {
        track_id: "b",
        track_name: "T2",
        artist_name: "B",
        album_art_url: null,
        played_at: "2026-12-25T10:00:00.000Z",
      },
      {
        track_id: "a",
        track_name: "T",
        artist_name: "A",
        album_art_url: null,
        played_at: "2026-12-25T09:00:00.000Z",
      },
    ];
    const items = collapseListeningRuns(rows);
    assert.equal(items.length, 3);
    assert.equal(items[0]!.trackId, "a");
    assert.equal(items[0]!.playCount, 2);
    assert.equal(items[0]!.lastSeenAt, "2026-12-25T12:00:00.000Z");
    assert.equal(items[0]!.playedAt, "2026-12-25T11:00:00.000Z");
    assert.equal(items[1]!.trackId, "b");
    assert.equal(items[2]!.trackId, "a");
    assert.equal(items[2]!.playCount, 1);
  });

  it("enriches shared match and viewer also played", () => {
    const enriched = enrichListeningItems(
      [
        {
          trackId: "match",
          trackName: "M",
          artistName: "X",
          albumArtUrl: null,
          playedAt: "2026-12-25T10:00:00.000Z",
          lastSeenAt: "2026-12-25T10:00:00.000Z",
          playCount: 1,
        },
      ],
      { matchedTrackId: "match", viewerTrackIds: new Set(["other"]) },
    );
    assert.equal(enriched[0]!.sharedMatch, true);
    assert.equal(enriched[0]!.viewerAlsoPlayed, false);
    assert.ok(enriched[0]!.spotifyUrl.includes("match"));
  });

  it("paginates with cursor on lastSeenAt", () => {
    const items = collapseListeningRuns(
      [0, 1, 2].map((i) => ({
        track_id: `t${i}`,
        track_name: null,
        artist_name: null,
        album_art_url: null,
        played_at: new Date(Date.UTC(2026, 11, 25, 12 - i)).toISOString(),
      })),
    );
    const first = paginateCollapsedItems(items, null, 2);
    assert.equal(first.page.length, 2);
    assert.ok(first.nextCursor);
    const second = paginateCollapsedItems(items, first.nextCursor, 2);
    assert.equal(second.page.length, 1);
    assert.equal(second.nextCursor, null);
  });

  it("peerSharingVisible requires opt-in and matching", () => {
    assert.equal(
      peerSharingVisible({
        share_24h_feed: true,
        share_24h_feed_consented_at: "2026-01-01T00:00:00Z",
        matching_enabled: true,
      }),
      true,
    );
    assert.equal(
      peerSharingVisible({
        share_24h_feed: false,
        share_24h_feed_consented_at: "2026-01-01T00:00:00Z",
        matching_enabled: true,
      }),
      false,
    );
    assert.equal(
      peerSharingVisible({
        share_24h_feed: true,
        share_24h_feed_consented_at: null,
        matching_enabled: true,
      }),
      false,
    );
  });
});