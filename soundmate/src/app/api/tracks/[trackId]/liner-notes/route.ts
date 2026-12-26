import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { getTrackLinerNotes } from "@/lib/liner-notes/service";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { ensureAccessToken } from "@/lib/spotify-tokens";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ trackId: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: NO_STORE },
    );
  }

  const { trackId: rawId } = await context.params;
  const trackId = normalizeSpotifyTrackId(rawId);
  if (!trackId) {
    return NextResponse.json(
      { error: "Invalid track id" },
      { status: 400, headers: NO_STORE },
    );
  }

  const accessToken = await ensureAccessToken(auth.supabase, auth.profile);
  const result = await getTrackLinerNotes(
    auth.supabase,
    trackId,
    accessToken,
  );

  return NextResponse.json(result, { headers: NO_STORE });
}