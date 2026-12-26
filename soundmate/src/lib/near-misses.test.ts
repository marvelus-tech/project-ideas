import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decodeNearMissToken,
  encodeNearMissToken,
  isWithinNearMissWindow,
  minutesBetween,
  pairQualifiesAsNearMiss,
  pairTrackKey,
} from "@/lib/near-misses";
import { NEAR_MISS_WINDOW_MS } from "@/lib/near-miss-constants";

describe("near miss window", () => {
  it("allows listens within 30 minutes", () => {
    const a = "2025-06-01T12:00:00Z";
    const b = "2025-06-01T12:18:00Z";
    assert.equal(isWithinNearMissWindow(a, b), true);
    assert.equal(minutesBetween(a, b), 18);
  });

  it("rejects listens beyond 30 minutes", () => {
    const a = "2025-06-01T12:00:00Z";
    const b = "2025-06-01T12:31:00Z";
    assert.equal(isWithinNearMissWindow(a, b), false);
    assert.equal(minutesBetween(a, b) * 60_000 > NEAR_MISS_WINDOW_MS, true);
  });
});

describe("pairQualifiesAsNearMiss", () => {
  const user = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const peer = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const track = "3n3Ppam7vgaVa1iaRUpHlk";

  it("excludes self and dismissed pairs", () => {
    const dismissed = new Set([pairTrackKey(user, peer, track)]);
    assert.equal(
      pairQualifiesAsNearMiss({
        myUserId: user,
        peerUserId: user,
        trackId: track,
        myPlayedAt: "2025-06-01T12:00:00Z",
        peerPlayedAt: "2025-06-01T12:10:00Z",
        excludedPairs: new Set(),
        dismissedKeys: new Set(),
      }),
      false,
    );
    assert.equal(
      pairQualifiesAsNearMiss({
        myUserId: user,
        peerUserId: peer,
        trackId: track,
        myPlayedAt: "2025-06-01T12:00:00Z",
        peerPlayedAt: "2025-06-01T12:10:00Z",
        excludedPairs: new Set(),
        dismissedKeys: dismissed,
      }),
      false,
    );
  });

  it("qualifies close listens with no exclusions", () => {
    assert.equal(
      pairQualifiesAsNearMiss({
        myUserId: user,
        peerUserId: peer,
        trackId: track,
        myPlayedAt: "2025-06-01T12:00:00Z",
        peerPlayedAt: "2025-06-01T12:10:00Z",
        excludedPairs: new Set(),
        dismissedKeys: new Set(),
      }),
      true,
    );
  });
});

describe("near miss token", () => {
  it("round-trips peer and track", () => {
    const user = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const peer = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const track = "3n3Ppam7vgaVa1iaRUpHlk";
    const secret = "test-secret";
    const token = encodeNearMissToken(user, peer, track, secret);
    const decoded = decodeNearMissToken(token, secret);
    assert.ok(decoded);
    assert.equal(decoded!.userId, user);
    assert.equal(decoded!.peerId, peer);
    assert.equal(decoded!.trackId, track);
  });
});