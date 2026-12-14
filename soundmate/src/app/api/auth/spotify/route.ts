import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { resolveAppOrigin, spotifyCallbackUrl } from "@/lib/app-origin";
import { spotifyAuthorizeUrl } from "@/lib/spotify";

export async function GET(request: NextRequest) {
  try {
    const state = randomBytes(16).toString("hex");
    const jar = await cookies();
    jar.set("spotify_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 600,
      path: "/",
    });
    const origin = resolveAppOrigin(request);
    const url = spotifyAuthorizeUrl(state, spotifyCallbackUrl(origin));
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.json(
      { error: "Spotify OAuth is not configured. Add credentials to .env.local." },
      { status: 503 },
    );
  }
}