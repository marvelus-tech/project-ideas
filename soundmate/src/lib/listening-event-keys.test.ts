import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listeningEventDedupeKey } from "@/lib/listening-event-keys";

describe("listeningEventDedupeKey", () => {
  it("treats Z and +00:00 as the same instant", () => {
    const a = listeningEventDedupeKey("track", "2026-06-01T12:00:00.000Z");
    const b = listeningEventDedupeKey(
      "track",
      "2026-06-01T12:00:00.000+00:00",
    );
    assert.equal(a, b);
  });
});