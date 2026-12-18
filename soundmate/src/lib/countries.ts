/** ISO 3166-1 alpha-2 helpers for profile country display. */

const FLAG_BASE = 0x1f1e6;
const LETTER_A = 65;

export function isIsoCountryCode(value: string): value is string {
  if (!/^[A-Z]{2}$/.test(value)) return false;
  try {
    const name = regionDisplayName(value);
    return Boolean(name && name !== value);
  } catch {
    return false;
  }
}

export function regionDisplayName(
  code: string,
  locale = "en",
): string | undefined {
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return undefined;
  try {
    const dn = new Intl.DisplayNames([locale], { type: "region" });
    return dn.of(upper) ?? upper;
  } catch {
    return upper;
  }
}

export function countryFlagEmoji(code: string): string {
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return "";
  return String.fromCodePoint(
    ...upper.split("").map((ch) => FLAG_BASE + ch.charCodeAt(0) - LETTER_A),
  );
}

/** Sorted { code, name } for Settings dropdown. */
export function listCountryOptions(locale = "en"): { code: string; name: string }[] {
  const codes = listRegionCodes();
  const dn = new Intl.DisplayNames([locale], { type: "region" });
  const options = codes
    .map((code) => ({
      code,
      name: dn.of(code) ?? code,
    }))
    .filter((row) => row.name && row.name !== row.code);
  options.sort((a, b) => a.name.localeCompare(b.name, locale));
  return options;
}

function listRegionCodes(): string[] {
  const intl = Intl as unknown as {
    supportedValuesOf?: (key: string) => string[];
  };
  if (typeof intl.supportedValuesOf === "function") {
    try {
      return intl
        .supportedValuesOf("region")
        .filter((r) => /^[A-Z]{2}$/.test(r));
    } catch {
      return FALLBACK_COUNTRY_CODES;
    }
  }
  return FALLBACK_COUNTRY_CODES;
}

/** Subset when Intl.supportedValuesOf is unavailable (SSR edge cases). */
const FALLBACK_COUNTRY_CODES = [
  "AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU",
  "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL",
  "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BV", "BW", "BY", "BZ", "CA", "CC",
  "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV",
  "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG",
  "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD",
  "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT",
  "GU", "GW", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM",
  "IN", "IO", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH",
  "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK",
  "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH",
  "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW",
  "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR",
  "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR",
  "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC",
  "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS",
  "ST", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL",
  "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY",
  "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "YT", "ZA",
  "ZM", "ZW",
];

export type PeerCountryPublic = {
  code: string;
  name: string;
  flag: string;
  listeningLine: string;
};

export function peerCountryForDisplay(row: {
  country_code?: string | null;
  show_country_on_matches?: boolean | null;
}): PeerCountryPublic | null {
  if (row.show_country_on_matches === false) return null;
  const code = row.country_code?.toUpperCase();
  if (!code || !isIsoCountryCode(code)) return null;
  const name = regionDisplayName(code) ?? code;
  const flag = countryFlagEmoji(code);
  return {
    code,
    name,
    flag,
    listeningLine: `Also listening from ${name}`,
  };
}