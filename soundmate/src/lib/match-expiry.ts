import { MATCH_CONNECT_WINDOW_MS } from "@/lib/constants";

/** Latest shared-listen moment for a pair on one track. */
export function computeOverlapAt(
  myPlayedAt: Date | string,
  peerPlayedAt: Date | string,
): Date {
  const my = typeof myPlayedAt === "string" ? new Date(myPlayedAt) : myPlayedAt;
  const peer =
    typeof peerPlayedAt === "string" ? new Date(peerPlayedAt) : peerPlayedAt;
  return new Date(Math.max(my.getTime(), peer.getTime()));
}

export function expiresAtFromOverlap(overlapAt: Date): Date {
  return new Date(overlapAt.getTime() + MATCH_CONNECT_WINDOW_MS);
}

/** Connect window for a new or backfilled suggestion (overlap = later listen). */
export function establishmentExpiryFields(
  playedAtA: Date | string,
  playedAtB: Date | string,
) {
  const overlapAt = computeOverlapAt(playedAtA, playedAtB);
  const expiresAt = expiresAtFromOverlap(overlapAt);
  return {
    overlap_at: overlapAt.toISOString(),
    expires_at: expiresAt.toISOString(),
  };
}

export function effectiveExpiresAt(
  expiresAt: string | null | undefined,
  overlapAt: string | null | undefined,
  createdAt: string,
): string {
  if (expiresAt) return expiresAt;
  if (overlapAt) return expiresAtFromOverlap(new Date(overlapAt)).toISOString();
  return new Date(
    new Date(createdAt).getTime() + MATCH_CONNECT_WINDOW_MS,
  ).toISOString();
}

export function isExpired(expiresAt: Date | string | null | undefined, now = Date.now()): boolean {
  if (!expiresAt) return false;
  const t = typeof expiresAt === "string" ? new Date(expiresAt).getTime() : expiresAt.getTime();
  return t <= now;
}

export function formatConnectCountdown(msRemaining: number): string {
  if (msRemaining <= 0) return "Expired";
  const totalSec = Math.floor(msRemaining / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (h > 0) return `Connect within ${h}h ${pad(m)}m ${pad(s)}s`;
  if (m > 0) return `Connect within ${m}m ${pad(s)}s`;
  return `Connect within ${s}s`;
}