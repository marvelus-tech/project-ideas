import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  connectNearMiss,
  decodeNearMissToken,
  encodeNearMissToken,
  findNearMissCandidates,
  isMissingNearMissDismissalsTable,
} from "@/lib/near-misses";

const NO_STORE = { "Cache-Control": "private, no-store" };

function nearMissSecret(): string {
  return (
    process.env.SESSION_SECRET ??
    process.env.NEAR_MISS_TOKEN_SECRET ??
    "dev-near-miss"
  );
}

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  if (!auth.profile.matching_enabled) {
    return NextResponse.json(
      { nearMisses: [], enabled: false },
      { headers: NO_STORE },
    );
  }

  let candidates;
  try {
    candidates = await findNearMissCandidates(
      auth.supabase,
      auth.profile.id,
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE });
  }

  const secret = nearMissSecret();
  const nearMisses = candidates.map((c) => ({
    id: encodeNearMissToken(
      auth.profile.id,
      c.peerId,
      c.trackId,
      secret,
    ),
    track: {
      id: c.trackId,
      name: c.trackName,
      artist: c.artistName,
      art: c.albumArtUrl,
    },
    minutesApart: c.minutesApart,
    peerPlayedAfterYou: c.peerAfterViewer,
  }));

  return NextResponse.json(
    { nearMisses, enabled: true },
    { headers: NO_STORE },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  if (!auth.profile.matching_enabled) {
    return NextResponse.json(
      { error: "Matching is off" },
      { status: 403, headers: NO_STORE },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: NO_STORE },
    );
  }

  const id = typeof body.id === "string" ? body.id : "";
  const action = body.action === "pass" ? "pass" : "connect";
  const decoded = decodeNearMissToken(id, nearMissSecret());
  if (!decoded || decoded.userId !== auth.profile.id) {
    return NextResponse.json(
      { error: "Invalid near miss" },
      { status: 400, headers: NO_STORE },
    );
  }

  const candidates = await findNearMissCandidates(
    auth.supabase,
    auth.profile.id,
  );
  const candidate = candidates.find(
    (c) => c.peerId === decoded.peerId && c.trackId === decoded.trackId,
  );
  if (!candidate) {
    return NextResponse.json(
      { error: "Near miss expired" },
      { status: 410, headers: NO_STORE },
    );
  }

  if (action === "pass") {
    const { error } = await auth.supabase.from("near_miss_dismissals").insert({
      user_id: auth.profile.id,
      peer_id: decoded.peerId,
      track_id: decoded.trackId,
    });
    if (error) {
      if (isMissingNearMissDismissalsTable(error)) {
        return NextResponse.json(
          { ok: true, degraded: true },
          { headers: NO_STORE },
        );
      }
      if (error.code === "23505") {
        return NextResponse.json({ ok: true }, { headers: NO_STORE });
      }
      return NextResponse.json(
        { error: error.message },
        { status: 500, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  try {
    const result = await connectNearMiss(
      auth.supabase,
      auth.profile.id,
      candidate,
    );
    return NextResponse.json({
      ok: true,
      matchId: result.match.id,
      connectionId: result.connectionId,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Connect failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}