import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";

export type SessionPayload = {
  sub: string;
  spotifyUserId: string;
  accountEmail?: string | null;
};

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload) {
  const secret = getSecret();
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const body: Record<string, string> = {
    spotifyUserId: payload.spotifyUserId,
  };
  const email = payload.accountEmail?.trim().toLowerCase();
  if (email) body.accountEmail = email;

  return new SignJWT(body)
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
    const accountEmail =
      typeof payload.accountEmail === "string"
        ? payload.accountEmail
        : undefined;
    return { sub, spotifyUserId, accountEmail };
  } catch {
    return null;
  }
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}