import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { spotifyAuthorizeUrl } from "@/lib/spotify";

export async function GET() {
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
    const url = spotifyAuthorizeUrl(state);
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.json(
      { error: "Spotify OAuth is not configured. Add credentials to .env.local." },
      { status: 503 },
    );
  }
}