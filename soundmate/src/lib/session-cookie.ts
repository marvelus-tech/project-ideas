import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";
import { createSessionToken, type SessionPayload } from "@/lib/session";

export async function writeSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}