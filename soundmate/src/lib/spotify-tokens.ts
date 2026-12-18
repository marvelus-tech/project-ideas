import { refreshAccessToken, fetchSpotifyProfile } from "@/lib/spotify";
import type { ProfileRow } from "@/lib/matching";
import { applySpotifyCountryIfAllowed } from "@/lib/profile-country";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function ensureAccessToken(
  supabase: SupabaseClient,
  profile: ProfileRow,
): Promise<string | null> {
  if (!profile.spotify_refresh_token && !profile.spotify_access_token) {
    return null;
  }

  const expiresAt = profile.spotify_token_expires_at
    ? new Date(profile.spotify_token_expires_at).getTime()
    : 0;
  const stillValid =
    profile.spotify_access_token && expiresAt > Date.now() + 60_000;

  if (stillValid && profile.spotify_access_token) {
    return profile.spotify_access_token;
  }

  if (!profile.spotify_refresh_token) {
    return profile.spotify_access_token;
  }

  const tokens = await refreshAccessToken(profile.spotify_refresh_token);
  const expires = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

  await supabase
    .from("profiles")
    .update({
      spotify_access_token: tokens.access_token,
      spotify_refresh_token:
        tokens.refresh_token ?? profile.spotify_refresh_token,
      spotify_token_expires_at: expires,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  try {
    const me = await fetchSpotifyProfile(tokens.access_token);
    await applySpotifyCountryIfAllowed(
      supabase,
      profile.id,
      profile.country_set_by_user,
      me.country,
    );
  } catch {
    // Country sync is best-effort; playback still works
  }

  return tokens.access_token;
}