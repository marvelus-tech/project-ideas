import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseReleaseYearFromLinerCards } from "@/lib/personal-listening-summary-years";

describe("parseReleaseYearFromLinerCards", () => {
  it("reads year from recording card", () => {
    const y = parseReleaseYearFromLinerCards([
      {
        kind: "recording",
        label: "Recording & release",
        index: "01",
        text: "Album: Channel Orange. First released 2012. Label: Def Jam.",
        sources: [],
      },
    ]);
    assert.equal(y, 2012);
  });
});