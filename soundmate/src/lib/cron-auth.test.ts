import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { isAuthorizedCron } from "@/lib/cron-auth";

describe("cron auth", () => {
  it("rejects when CRON_SECRET is unset", () => {
    const prev = process.env.CRON_SECRET;
    delete process.env.CRON_SECRET;
    const req = new NextRequest("http://localhost/api/cron/poll-playback", {
      headers: { authorization: "Bearer anything" },
    });
    assert.equal(isAuthorizedCron(req), false);
    process.env.CRON_SECRET = prev;
  });

  it("accepts bearer token when secret matches", () => {
    process.env.CRON_SECRET = "test-secret";
    const req = new NextRequest("http://localhost/api/cron/poll-playback", {
      method: "GET",
      headers: { authorization: "Bearer test-secret" },
    });
    assert.equal(isAuthorizedCron(req), true);
  });
});