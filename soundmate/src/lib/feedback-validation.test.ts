import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseFeedbackBody,
  sanitizeFeedbackMessage,
} from "@/lib/feedback-validation";

describe("feedback validation", () => {
  it("rejects invalid categories", () => {
    const r = parseFeedbackBody({ category: "praise", message: "Hi" });
    assert.equal(r.ok, false);
  });

  it("strips control characters and enforces length", () => {
    const clean = sanitizeFeedbackMessage("Hello\u0007 world");
    assert.equal(clean, "Hello world");
    const ok = parseFeedbackBody({ category: "idea", message: clean });
    assert.equal(ok.ok, true);
  });

  it("validates optional reply email", () => {
    const bad = parseFeedbackBody({
      category: "bug",
      message: "x",
      replyEmail: "not-an-email",
    });
    assert.equal(bad.ok, false);
    const good = parseFeedbackBody({
      category: "bug",
      message: "x",
      replyEmail: "you@example.com",
    });
    assert.equal(good.ok, true);
  });
});