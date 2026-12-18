import type { ProfileRow } from "@/lib/matching";
import { isIsoCountryCode } from "@/lib/countries";
import type { SupabaseClient } from "@supabase/supabase-js";

export type CountrySource = "settings" | "spotify" | "ip";

export type CountryProfileFields = {
  country_code: string | null;
  country_source: CountrySource | null;
  show_country_on_matches: boolean;
  country_set_by_user: boolean;
};

/** Vercel / Cloudflare geo headers on Edge. */
export function readCountryFromRequestHeaders(
  headers: Headers,
): string | null {
  const candidates = [
    headers.get("x-vercel-ip-country"),
    headers.get("cf-ipcountry"),
  ];
  for (const raw of candidates) {
    if (!raw || raw === "XX" || raw === "T1") continue;
    const code = raw.trim().toUpperCase();
    if (isIsoCountryCode(code)) return code;
  }
  return null;
}

export async function applyIpCountryIfNeeded(
  supabase: SupabaseClient,
  profile: Pick<
    ProfileRow,
    "id" | "country_code" | "country_set_by_user"
  >,
  headers: Headers,
): Promise<void> {
  if (profile.country_set_by_user || profile.country_code) return;
  const code = readCountryFromRequestHeaders(headers);
  if (!code) return;

  await supabase
    .from("profiles")
    .update({
      country_code: code,
      country_source: "ip",
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);
}

export async function applySpotifyCountryIfAllowed(
  supabase: SupabaseClient,
  profileId: string,
  countrySetByUser: boolean,
  spotifyCountry: string | null | undefined,
): Promise<void> {
  if (countrySetByUser) return;
  if (!spotifyCountry) return;
  const code = spotifyCountry.trim().toUpperCase();
  if (!isIsoCountryCode(code)) return;

  await supabase
    .from("profiles")
    .update({
      country_code: code,
      country_source: "spotify",
      updated_at: new Date().toISOString(),
    })
    .eq("id", profileId);
}

export async function refreshSpotifyCountryForProfile(
  supabase: SupabaseClient,
  profile: ProfileRow,
  accessToken: string,
): Promise<void> {
  if (profile.country_set_by_user) return;
  const { fetchSpotifyProfile } = await import("@/lib/spotify");
  const me = await fetchSpotifyProfile(accessToken);
  await applySpotifyCountryIfAllowed(
    supabase,
    profile.id,
    profile.country_set_by_user,
    me.country,
  );
}