import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkFeedbackRateLimit,
  resetFeedbackRateLimitForTests,
} from "@/lib/feedback-rate-limit";

describe("feedback rate limit", () => {
  it("allows five requests then blocks", () => {
    resetFeedbackRateLimitForTests();
    const key = "test-key";
    for (let i = 0; i < 5; i++) {
      assert.equal(checkFeedbackRateLimit(key).ok, true);
    }
    assert.equal(checkFeedbackRateLimit(key).ok, false);
  });
});