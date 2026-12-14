import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { requireAdmin } from "@/lib/matching";
import { ensureSupabaseAuthUser } from "@/lib/supabase/auth-user";
import { createSessionToken } from "@/lib/session";
import {
  exchangeCodeForTokens,
  fetchSpotifyProfile,
} from "@/lib/spotify";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const savedState = jar.get("spotify_oauth_state")?.value;
  jar.delete("spotify_oauth_state");

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      new URL("/?error=oauth", process.env.NEXT_PUBLIC_APP_URL ?? request.url),
    );
  }

  let supabase;
  try {
    supabase = requireAdmin();
  } catch {
    return NextResponse.redirect(
      new URL("/?error=supabase", process.env.NEXT_PUBLIC_APP_URL ?? request.url),
    );
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    const spotifyUser = await fetchSpotifyProfile(tokens.access_token);
    const expires = new Date(
      Date.now() + tokens.expires_in * 1000,
    ).toISOString();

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

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const response = NextResponse.redirect(new URL("/home", appUrl));
    response.cookies.set(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/?error=token", process.env.NEXT_PUBLIC_APP_URL ?? request.url),
    );
  }
}