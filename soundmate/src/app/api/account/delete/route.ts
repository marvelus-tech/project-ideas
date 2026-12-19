import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { SESSION_COOKIE } from "@/lib/constants";

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => ({}));
  if (body?.confirm !== "DELETE") {
    return NextResponse.json(
      { error: 'Type DELETE in confirm to delete your account.' },
      { status: 400 },
    );
  }

  const { supabase, profile } = auth;
  const { error } = await supabase.from("profiles").delete().eq("id", profile.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}