import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { isOnPremiumAllowlist } from "./premium";

const ENV_KEY = "PREMIUM_ALLOWLIST";

describe("premium allowlist", () => {
  const prev = process.env[ENV_KEY];

  afterEach(() => {
    if (prev === undefined) delete process.env[ENV_KEY];
    else process.env[ENV_KEY] = prev;
  });

  beforeEach(() => {
    delete process.env[ENV_KEY];
  });

  it("matches account email case-insensitively", () => {
    process.env[ENV_KEY] = "ok3to@proton.me";
    assert.equal(
      isOnPremiumAllowlist(
        { id: "x", spotify_user_id: "s", account_email: "OK3TO@proton.me" },
        null,
      ),
      true,
    );
  });

  it("matches session email when profile email unset", () => {
    process.env[ENV_KEY] = "tester@example.com";
    assert.equal(
      isOnPremiumAllowlist(
        { id: "x", spotify_user_id: "s" },
        "Tester@Example.com",
      ),
      true,
    );
  });
});