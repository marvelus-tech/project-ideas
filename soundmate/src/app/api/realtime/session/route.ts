import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { ensureSupabaseAuthUser } from "@/lib/supabase/auth-user";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const session = await ensureSupabaseAuthUser(
      auth.supabase,
      auth.profile.id,
      auth.profile.display_name,
    );
    return NextResponse.json(session);
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Realtime session unavailable";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}