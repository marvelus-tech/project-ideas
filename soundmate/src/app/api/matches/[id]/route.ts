import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { respondToMatch } from "@/lib/matching";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const action = body.action === "decline" ? "decline" : "accept";

  try {
    const result = await respondToMatch(auth.supabase, auth.profile.id, id, action);
    return NextResponse.json({
      ok: true,
      match: result.match,
      connectionId: result.connectionId,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to update match";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}