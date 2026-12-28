import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  matchPeriodForOverlap,
  overlapStillVisible,
} from "@/lib/match-periods";

const NOW = Date.parse("2026-12-27T12:00:00.000Z");

describe("match periods (3-day return)", () => {
  it("groups overlaps into three 24h buckets within 72h", () => {
    assert.equal(
      matchPeriodForOverlap("2026-12-27T08:00:00.000Z", "2026-12-27T08:00:00.000Z", NOW),
      "recent",
    );
    assert.equal(
      matchPeriodForOverlap("2026-12-26T10:00:00.000Z", "2026-12-26T10:00:00.000Z", NOW),
      "previous",
    );
    assert.equal(
      matchPeriodForOverlap("2026-12-25T10:00:00.000Z", "2026-12-25T10:00:00.000Z", NOW),
      "older",
    );
  });

  it("hides overlaps older than 72h", () => {
    assert.equal(
      overlapStillVisible(
        "2026-12-23T10:00:00.000Z",
        "2026-12-23T10:00:00.000Z",
        NOW,
      ),
      false,
    );
    assert.equal(
      overlapStillVisible(
        "2026-12-25T10:00:00.000Z",
        "2026-12-25T10:00:00.000Z",
        NOW,
      ),
      true,
    );
  });
});