import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";

export type SessionPayload = {
  sub: string;
  spotifyUserId: string;
};

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload) {
  const secret = getSecret();
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return new SignJWT({ spotifyUserId: payload.spotifyUserId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function readSession(): Promise<SessionPayload | null> {
  const secret = getSecret();
  if (!secret) return null;
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const sub = payload.sub;
    const spotifyUserId = payload.spotifyUserId as string | undefined;
    if (!sub || !spotifyUserId) return null;
    return { sub, spotifyUserId };
  } catch {
    return null;
  }
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}