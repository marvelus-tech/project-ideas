import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isMissingTrackReactionsTable,
  isTrackReactionKind,
  putMeOnPrefill,
  reactionReplyPrefill,
} from "@/lib/track-reactions";

describe("isTrackReactionKind", () => {
  it("accepts known reactions", () => {
    assert.equal(isTrackReactionKind("save"), true);
    assert.equal(isTrackReactionKind("fire"), true);
    assert.equal(isTrackReactionKind("put_me_on"), true);
    assert.equal(isTrackReactionKind("nope"), false);
  });
});

describe("putMeOnPrefill", () => {
  it("uses track title", () => {
    assert.equal(putMeOnPrefill("Nights"), "Put me on to Nights");
  });
});

describe("reactionReplyPrefill", () => {
  it("handles fire reactions", () => {
    const text = reactionReplyPrefill("Elena", "fire", "Nights");
    assert.match(text, /Nights/);
  });
});

describe("isMissingTrackReactionsTable", () => {
  it("detects missing table errors", () => {
    assert.equal(
      isMissingTrackReactionsTable({
        code: "PGRST205",
        message: "track_reactions",
      }),
      true,
    );
    assert.equal(
      isMissingTrackReactionsTable({
        message: 'relation "track_reactions" does not exist',
      }),
      true,
    );
    assert.equal(isMissingTrackReactionsTable(null), false);
  });
});