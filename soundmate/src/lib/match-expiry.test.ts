import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeOverlapAt,
  establishmentExpiryFields,
  expiresAtFromOverlap,
  formatConnectCountdown,
  isExpired,
} from "@/lib/match-expiry";

describe("match expiry", () => {
  it("overlap is the later of two play times", () => {
    const a = new Date("2026-12-14T10:00:00Z");
    const b = new Date("2026-12-14T16:00:00Z");
    assert.equal(computeOverlapAt(a, b).toISOString(), b.toISOString());
    assert.equal(computeOverlapAt(b, a).toISOString(), b.toISOString());
  });

  it("expires_at is overlap + 72h connect window", () => {
    const overlap = new Date("2026-12-14T12:00:00Z");
    const expires = expiresAtFromOverlap(overlap);
    assert.equal(expires.getTime() - overlap.getTime(), 72 * 60 * 60 * 1000);
  });

  it("isExpired respects expires_at", () => {
    const exp = new Date(Date.now() + 60_000).toISOString();
    assert.equal(isExpired(exp), false);
    assert.equal(isExpired(new Date(Date.now() - 1).toISOString()), true);
  });

  it("formats countdown with seconds", () => {
    assert.equal(
      formatConnectCountdown(4 * 3600_000 + 12 * 60_000 + 32_000),
      "Connect within 4h 12m 32s",
    );
    assert.equal(formatConnectCountdown(0), "Expired");
  });

  it("asymmetric listen: A earlier B later, A returns after 10h sees ~62h left", () => {
    const aPlay = new Date("2026-12-14T10:00:00Z");
    const bPlay = new Date("2026-12-14T11:00:00Z");
    const { overlap_at, expires_at } = establishmentExpiryFields(aPlay, bPlay);
    assert.equal(overlap_at, bPlay.toISOString());
    const aReturnMs = new Date("2026-12-14T21:00:00Z").getTime();
    const remaining = new Date(expires_at).getTime() - aReturnMs;
    assert.equal(remaining, 62 * 60 * 60 * 1000);
    assert.match(formatConnectCountdown(remaining), /62h/);
  });
});