import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { requireAdmin } from "@/lib/matching";
import { ensureSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { createSessionToken } from "@/lib/session";
import { resolveAppOrigin, spotifyCallbackUrl } from "@/lib/app-origin";
import {
  exchangeCodeForTokens,
  fetchSpotifyProfile,
} from "@/lib/spotify";
import { applySpotifyCountryIfAllowed } from "@/lib/profile-country";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const savedState = jar.get("spotify_oauth_state")?.value;
  jar.delete("spotify_oauth_state");

  const appOrigin = resolveAppOrigin(request);
  const callbackUri = spotifyCallbackUrl(appOrigin);

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/?error=oauth", appOrigin));
  }

  let supabase;
  try {
    supabase = requireAdmin();
  } catch {
    return NextResponse.redirect(new URL("/?error=supabase", appOrigin));
  }

  try {
    const tokens = await exchangeCodeForTokens(code, callbackUri);
    const spotifyUser = await fetchSpotifyProfile(tokens.access_token);
    const expires = new Date(
      Date.now() + tokens.expires_in * 1000,
    ).toISOString();

    const { data: existing } = await supabase
      .from("profiles")
      .select("id, country_set_by_user")
      .eq("spotify_user_id", spotifyUser.id)
      .maybeSingle();

    const { data: profile, error } = await supabase
      .from("profiles")
      .upsert(
        {
          spotify_user_id: spotifyUser.id,
          display_name: spotifyUser.display_name ?? "Listener",
          avatar_url: spotifyUser.images?.[0]?.url ?? null,
          spotify_access_token: tokens.access_token,
          spotify_refresh_token: tokens.refresh_token,
          spotify_token_expires_at: expires,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "spotify_user_id" },
      )
      .select("id, spotify_user_id")
      .single();

    if (error || !profile) {
      throw error ?? new Error("Profile upsert failed");
    }

    const countryLocked = Boolean(existing?.country_set_by_user);
    await applySpotifyCountryIfAllowed(
      supabase,
      profile.id,
      countryLocked,
      spotifyUser.country,
    );

    try {
      await ensureSupabaseAuthUser(
        supabase,
        profile.id,
        spotifyUser.display_name ?? "Listener",
      );
    } catch {
      // Realtime auth is optional until chat is used
    }

    const sessionToken = await createSessionToken({
      sub: profile.id,
      spotifyUserId: profile.spotify_user_id,
    });

    const response = NextResponse.redirect(new URL("/home", appOrigin));
    response.cookies.set(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/?error=token", appOrigin));
  }
}