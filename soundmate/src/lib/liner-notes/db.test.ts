import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isLinerNotesFresh,
  isMissingFeedbackTable,
  isMissingLinerNotesTable,
} from "@/lib/liner-notes/db";

describe("liner-notes db helpers", () => {
  it("treats fresh ready rows as cache hits", () => {
    const fresh = isLinerNotesFresh({
      track_id: "a",
      isrc: null,
      musicbrainz_recording_id: null,
      wikidata_id: null,
      cards: [],
      status: "ready",
      refreshed_at: new Date().toISOString(),
    });
    assert.equal(fresh, true);
  });

  it("detects missing table errors", () => {
    assert.equal(
      isMissingLinerNotesTable({
        code: "PGRST205",
        message: "track_liner_notes",
      }),
      true,
    );
    assert.equal(
      isMissingFeedbackTable({
        message: 'relation "user_feedback" does not exist',
      }),
      true,
    );
  });
});