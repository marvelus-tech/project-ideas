import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const { data, error } = await auth.supabase
    .from("profiles")
    .select(
      "share_24h_feed, share_24h_feed_consented_at, share_24h_feed_prompted_at, created_at",
    )
    .eq("id", auth.profile.id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Profile not found" },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      share24hFeed: Boolean(data.share_24h_feed),
      consentedAt: data.share_24h_feed_consented_at,
      promptedAt: data.share_24h_feed_prompted_at,
      profileCreatedAt: data.created_at,
    },
    { headers: NO_STORE },
  );
}

export async function PATCH(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  const now = new Date().toISOString();

  if (typeof body.share === "boolean") {
    updates.share_24h_feed = body.share;
    if (body.share) {
      updates.share_24h_feed_consented_at = now;
    }
  }

  if (body.promptAnswered === true) {
    const { data: current } = await auth.supabase
      .from("profiles")
      .select("share_24h_feed_prompted_at")
      .eq("id", auth.profile.id)
      .maybeSingle();
    if (!current?.share_24h_feed_prompted_at) {
      updates.share_24h_feed_prompted_at = now;
    }
  }

  if (Object.keys(updates).length === 1) {
    return NextResponse.json(
      { error: "No valid fields" },
      { status: 400, headers: NO_STORE },
    );
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update(updates)
    .eq("id", auth.profile.id);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  const { data: row } = await auth.supabase
    .from("profiles")
    .select(
      "share_24h_feed, share_24h_feed_consented_at, share_24h_feed_prompted_at, created_at",
    )
    .eq("id", auth.profile.id)
    .maybeSingle();

  return NextResponse.json(
    {
      share24hFeed: Boolean(row?.share_24h_feed),
      consentedAt: row?.share_24h_feed_consented_at ?? null,
      promptedAt: row?.share_24h_feed_prompted_at ?? null,
    },
    { headers: NO_STORE },
  );
}