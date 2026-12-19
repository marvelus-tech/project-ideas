import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { fetchTrackAudioFeatures } from "@/lib/spotify";
import { ensureAccessToken } from "@/lib/spotify-tokens";

export async function GET(
  _request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { trackId } = await context.params;
  if (!trackId || trackId.length > 64) {
    return NextResponse.json({ error: "Invalid track" }, { status: 400 });
  }

  const accessToken = await ensureAccessToken(auth.supabase, auth.profile);
  if (!accessToken) {
    return NextResponse.json({ error: "Spotify not linked" }, { status: 400 });
  }

  const features = await fetchTrackAudioFeatures(accessToken, trackId);
  if (!features) {
    return NextResponse.json({ error: "Features unavailable" }, { status: 404 });
  }

  return NextResponse.json({ features });
}