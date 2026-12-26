import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

describe("normalizeSpotifyTrackId", () => {
  it("strips spotify URI wrapper", () => {
    assert.equal(
      normalizeSpotifyTrackId("spotify:track:6koKhr46c2rADzma2eBelC"),
      "6koKhr46c2rADzma2eBelC",
    );
  });

  it("trims plain ids", () => {
    assert.equal(normalizeSpotifyTrackId("  abc123  "), "abc123");
  });

  it("returns null for empty", () => {
    assert.equal(normalizeSpotifyTrackId(""), null);
    assert.equal(normalizeSpotifyTrackId(null), null);
  });
});