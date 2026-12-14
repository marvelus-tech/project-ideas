import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { requireUser } from "@/lib/api-auth";

export async function POST() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { supabase, profile } = auth;

  await supabase
    .from("listening_events")
    .delete()
    .eq("user_id", profile.id);

  await supabase
    .from("profiles")
    .update({
      spotify_access_token: null,
      spotify_refresh_token: null,
      spotify_token_expires_at: null,
      matching_enabled: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}