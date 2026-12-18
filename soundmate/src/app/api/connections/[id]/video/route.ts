import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { loadConnectionVideoContext } from "@/lib/connection-video";
import {
  createDailyMeetingToken,
  dailyRoomNameForConnection,
  ensureDailyRoom,
} from "@/lib/daily";
import { resolvePremiumAccess } from "@/lib/premium";
import { readSession } from "@/lib/session";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const ctx = await loadConnectionVideoContext(
    auth.supabase,
    id,
    auth.profile.id,
  );
  if (!ctx) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!ctx.active) {
    return NextResponse.json({ error: "Connection ended" }, { status: 410 });
  }

  const session = await readSession();
  const { premium } = await resolvePremiumAccess(
    auth.supabase,
    auth.profile,
    session?.accountEmail,
  );
  if (!premium) {
    return NextResponse.json(
      { error: "premium_required", code: "premium_required" },
      { status: 403 },
    );
  }

  if (!process.env.DAILY_API_KEY) {
    return NextResponse.json(
      { error: "Video is not configured on this deployment" },
      { status: 503 },
    );
  }

  try {
    const roomName = dailyRoomNameForConnection(id);
    const roomUrl = await ensureDailyRoom(roomName);
    const token = await createDailyMeetingToken({
      roomName,
      userName: auth.profile.display_name,
      userId: auth.profile.id,
    });

    return NextResponse.json({
      roomUrl,
      token,
      peer: ctx.peer,
      track: ctx.track,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Video session failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}