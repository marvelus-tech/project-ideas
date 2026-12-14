import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { readSession } from "@/lib/session";
import { requireAdmin } from "@/lib/matching";

export async function POST() {
  const session = await readSession();
  if (session) {
    try {
      const supabase = requireAdmin();
      await supabase
        .from("listening_events")
        .delete()
        .eq("user_id", session.sub);
    } catch {
      // best-effort cleanup
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}