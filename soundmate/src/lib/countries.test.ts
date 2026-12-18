import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  countryFlagEmoji,
  isIsoCountryCode,
  peerCountryForDisplay,
  regionDisplayName,
} from "./countries";

describe("countries", () => {
  it("validates ISO codes", () => {
    assert.equal(isIsoCountryCode("JP"), true);
    assert.equal(isIsoCountryCode("X"), false);
  });

  it("renders Japan flag and listening line", () => {
    assert.equal(countryFlagEmoji("JP"), "🇯🇵");
    assert.match(regionDisplayName("JP") ?? "", /Japan/);
    const peer = peerCountryForDisplay({
      country_code: "JP",
      show_country_on_matches: true,
    });
    assert.equal(peer?.listeningLine, "Also listening from Japan");
  });

  it("hides country when user opted out", () => {
    assert.equal(
      peerCountryForDisplay({
        country_code: "JP",
        show_country_on_matches: false,
      }),
      null,
    );
  });
});