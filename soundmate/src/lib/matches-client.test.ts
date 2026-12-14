import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesListsEqual } from "@/lib/matches-client";
import type { MatchCardData } from "@/components/match-card";

const base: MatchCardData = {
  id: "a",
  track: { id: "t1", name: "Song", artist: "Art", art: null },
  myStatus: "pending",
  theirStatus: "pending",
  status: "pending",
  peer: {},
  expiresAt: "2030-01-01T00:00:00.000Z",
};

test("matchesListsEqual ignores order", () => {
  const one = [base, { ...base, id: "b" }];
  const two = [{ ...base, id: "b" }, base];
  assert.equal(matchesListsEqual(one, two), true);
});

test("matchesListsEqual detects status change", () => {
  const prev = [base];
  const next = [{ ...base, status: "connected" }];
  assert.equal(matchesListsEqual(prev, next), false);
});