import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";

async function assertParticipant(
  supabase: ReturnType<typeof import("@/lib/matching").requireAdmin>,
  connectionId: string,
  userId: string,
) {
  const { data, error } = await supabase
    .from("connections")
    .select("id, user_a_id, user_b_id, active")
    .eq("id", connectionId)
    .maybeSingle();
  if (error || !data) return null;
  if (data.user_a_id !== userId && data.user_b_id !== userId) return null;
  return data;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const connection = await assertParticipant(
    auth.supabase,
    id,
    auth.profile.id,
  );
  if (!connection) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data, error } = await auth.supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("connection_id", id)
    .order("created_at", { ascending: true })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ messages: data ?? [] });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const connection = await assertParticipant(
    auth.supabase,
    id,
    auth.profile.id,
  );
  if (!connection || !connection.active) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("messages")
    .insert({
      connection_id: id,
      sender_id: auth.profile.id,
      body: text,
    })
    .select("id, sender_id, body, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: data });
}