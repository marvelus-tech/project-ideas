import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isNewSharedListen } from "@/lib/match-rematch";

describe("isNewSharedListen", () => {
  it("rejects stale re-import of the same overlap", () => {
    const prior = "2026-12-20T10:00:00.000Z";
    assert.equal(
      isNewSharedListen(
        prior,
        "2026-12-20T09:00:00.000Z",
        "2026-12-20T10:00:00.000Z",
      ),
      false,
    );
  });

  it("accepts a later shared listen on the same track", () => {
    const prior = "2026-12-20T10:00:00.000Z";
    assert.equal(
      isNewSharedListen(
        prior,
        "2026-12-21T18:00:00.000Z",
        "2026-12-21T18:05:00.000Z",
      ),
      true,
    );
  });
});