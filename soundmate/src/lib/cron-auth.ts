import type { NextRequest } from "next/server";

/** Vercel Cron sends Authorization: Bearer CRON_SECRET. Reject when secret unset. */
export function isAuthorizedCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}