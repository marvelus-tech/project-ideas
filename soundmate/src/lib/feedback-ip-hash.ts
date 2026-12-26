import { createHash } from "node:crypto";

export function hashClientIp(
  ip: string | null,
  salt: string | undefined,
): string | null {
  if (!ip?.trim()) return null;
  const secret = salt ?? "syncdify-feedback";
  return createHash("sha256").update(`${secret}:${ip.trim()}`).digest("hex");
}