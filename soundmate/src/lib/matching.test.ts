import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { orderedPair } from "@/lib/matching";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

describe("normalizeSpotifyTrackId", () => {
  it("keeps bare spotify track ids case-sensitive", () => {
    assert.equal(normalizeSpotifyTrackId("3n3Ppam7vgaVa1iaRUpHlk"), "3n3Ppam7vgaVa1iaRUpHlk");
  });

  it("parses spotify URI", () => {
    assert.equal(
      normalizeSpotifyTrackId("spotify:track:3n3Ppam7vgaVa1iaRUpHlk"),
      "3n3Ppam7vgaVa1iaRUpHlk",
    );
  });
});

describe("orderedPair", () => {
  it("orders uuids for Postgres user_a < user_b check", () => {
    const a = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
    const b = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
    const [userA, userB] = orderedPair(a, b);
    assert.equal(userA, b);
    assert.equal(userB, a);
    assert.ok(
      userA.toLowerCase().replace(/-/g, "") < userB.toLowerCase().replace(/-/g, ""),
    );
  });

  it("is symmetric for two distinct users", () => {
    const x = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    const y = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    const p1 = orderedPair(x, y);
    const p2 = orderedPair(y, x);
    assert.deepEqual(p1, p2);
  });
});