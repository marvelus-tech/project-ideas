import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLinerNoteCards,
  pickIcebreakerCard,
} from "@/lib/liner-notes/build-cards";

describe("buildLinerNoteCards", () => {
  it("omits cards when sources have no facts", () => {
    assert.deepEqual(buildLinerNoteCards({}), []);
  });

  it("builds recording and story cards from grounded fields", () => {
    const cards = buildLinerNoteCards({
      recording: {
        albumTitle: "Blonde",
        firstReleaseYear: 2016,
        label: "Boys Don't Cry",
      },
      storyLine:
        "Pink + White appeared on Frank Ocean's album Blonde and drew wide acclaim.",
      credits: {
        writers: ["Frank Ocean", "Pharrell Williams"],
      },
    });
    assert.equal(cards.length, 3);
    assert.equal(cards[0].kind, "recording");
    assert.match(cards[0].text, /2016/);
    assert.equal(cards[1].kind, "story");
    assert.equal(cards[2].kind, "credits");
  });
});

describe("pickIcebreakerCard", () => {
  it("prefers story over credits", () => {
    const cards = buildLinerNoteCards({
      storyLine: "A notable Billboard performance followed release.",
      credits: { producers: ["Pharrell Williams"] },
    });
    const ice = pickIcebreakerCard(cards, "Pink + White");
    assert.ok(ice);
    assert.match(ice!.text, /Pink \+ White/);
    assert.match(ice!.text, /did you know/i);
  });
});