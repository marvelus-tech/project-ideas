import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeOverlapAt,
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

  it("expires_at is overlap + window", () => {
    const overlap = new Date("2026-12-14T12:00:00Z");
    const expires = expiresAtFromOverlap(overlap);
    assert.equal(expires.getTime() - overlap.getTime(), 24 * 60 * 60 * 1000);
  });

  it("isExpired respects expires_at", () => {
    const exp = new Date(Date.now() + 60_000).toISOString();
    assert.equal(isExpired(exp), false);
    assert.equal(isExpired(new Date(Date.now() - 1).toISOString()), true);
  });

  it("formats countdown", () => {
    assert.match(formatConnectCountdown(4 * 3600_000 + 12 * 60_000), /4h 12m/);
    assert.equal(formatConnectCountdown(0), "Expired");
  });
});