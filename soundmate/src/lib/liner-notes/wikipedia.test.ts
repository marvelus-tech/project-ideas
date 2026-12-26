import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { firstSubstantiveSentence } from "@/lib/liner-notes/wikipedia";

describe("firstSubstantiveSentence", () => {
  it("returns null for very short text", () => {
    assert.equal(firstSubstantiveSentence("Hi."), null);
  });

  it("picks a sentence within length bounds", () => {
    const text =
      "Short. This track debuted on a landmark album and reached charts worldwide after release.";
    const line = firstSubstantiveSentence(text);
    assert.ok(line);
    assert.match(line!, /landmark album/);
  });
});