import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  expireStaleMatchSuggestions,
  refreshUserMatches,
} from "@/lib/matching";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { profile, supabase } = auth;
  if (profile.matching_enabled) {
    await refreshUserMatches(supabase, profile.id);
  } else {
    await expireStaleMatchSuggestions(supabase);
  }

  return NextResponse.json({
    profile: {
      id: profile.id,
      displayName: profile.display_name,
      avatarUrl: profile.avatar_url,
      matchingEnabled: profile.matching_enabled,
      hasSpotify: Boolean(profile.spotify_refresh_token),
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
  if (typeof body.matchingEnabled === "boolean") {
    updates.matching_enabled = body.matchingEnabled;
    if (!body.matchingEnabled) {
      await auth.supabase
        .from("listening_events")
        .delete()
        .eq("user_id", auth.profile.id);
    }
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update(updates)
    .eq("id", auth.profile.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}