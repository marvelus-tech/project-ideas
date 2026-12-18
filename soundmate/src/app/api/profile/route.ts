import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { isIsoCountryCode } from "@/lib/countries";
import {
  expireStaleMatchSuggestions,
  getProfileById,
  refreshUserMatches,
} from "@/lib/matching";
import { resolvePremiumAccess, stripeCheckoutConfigured } from "@/lib/premium";
import {
  applyIpCountryIfNeeded,
  applySpotifyCountryIfAllowed,
} from "@/lib/profile-country";
import { readSession } from "@/lib/session";
import { writeSessionCookie } from "@/lib/session-cookie";
import { ensureAccessToken } from "@/lib/spotify-tokens";
import { fetchSpotifyProfile } from "@/lib/spotify";

export async function GET(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile, supabase } = auth;
  await applyIpCountryIfNeeded(supabase, profile, request.headers);
  if (profile.matching_enabled) {
    await refreshUserMatches(supabase, profile.id);
  } else {
    await expireStaleMatchSuggestions(supabase);
  }

  const session = await readSession();
  const { premium } = await resolvePremiumAccess(
    supabase,
    profile,
    session?.accountEmail,
  );

  return NextResponse.json({
    profile: {
      id: profile.id,
      displayName: profile.display_name,
      avatarUrl: profile.avatar_url,
      matchingEnabled: profile.matching_enabled,
      hasSpotify: Boolean(profile.spotify_refresh_token),
      accountEmail: profile.account_email ?? session?.accountEmail ?? null,
      premium,
      checkoutAvailable: stripeCheckoutConfigured(),
      countryCode: profile.country_code,
      countrySource: profile.country_source,
      countryAutomatic: !profile.country_set_by_user,
      showCountryOnMatches: profile.show_country_on_matches,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof body.displayName === "string") {
    updates.display_name = body.displayName.slice(0, 80);
  }
  if (typeof body.bio === "string") {
    updates.bio = body.bio.slice(0, 280);
  }
  if (typeof body.accountEmail === "string") {
    const trimmed = body.accountEmail.trim();
    updates.account_email = trimmed.length > 0 ? trimmed.slice(0, 320) : null;
  }
  if (typeof body.matchingEnabled === "boolean") {
    updates.matching_enabled = body.matchingEnabled;
    if (!body.matchingEnabled) {
      await auth.supabase
        .from("listening_events")
        .delete()
        .eq("user_id", auth.profile.id);
    }
  }

  if (typeof body.showCountryOnMatches === "boolean") {
    updates.show_country_on_matches = body.showCountryOnMatches;
  }

  let switchingToAutomatic = false;
  if (body.countryCode === null || body.countryAutomatic === true) {
    updates.country_set_by_user = false;
    updates.country_code = null;
    updates.country_source = null;
    switchingToAutomatic = true;
  } else if (typeof body.countryCode === "string") {
    const code = body.countryCode.trim().toUpperCase();
    if (!isIsoCountryCode(code)) {
      return NextResponse.json({ error: "Invalid country code" }, { status: 400 });
    }
    updates.country_code = code;
    updates.country_source = "settings";
    updates.country_set_by_user = true;
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update(updates)
    .eq("id", auth.profile.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const session = await readSession();
  if (session && typeof body.accountEmail === "string") {
    const trimmed = body.accountEmail.trim();
    await writeSessionCookie({
      sub: session.sub,
      spotifyUserId: session.spotifyUserId,
      accountEmail: trimmed.length > 0 ? trimmed : null,
    });
  }

  if (switchingToAutomatic) {
    const accessToken = await ensureAccessToken(auth.supabase, auth.profile);
    if (accessToken) {
      try {
        const me = await fetchSpotifyProfile(accessToken);
        await applySpotifyCountryIfAllowed(
          auth.supabase,
          auth.profile.id,
          false,
          me.country,
        );
      } catch {
        // fall through to IP
      }
    }
    const refreshed = await getProfileById(auth.supabase, auth.profile.id);
    if (refreshed && !refreshed.country_code) {
      await applyIpCountryIfNeeded(
        auth.supabase,
        refreshed,
        request.headers,
      );
    }
  }

  return NextResponse.json({ ok: true });
}