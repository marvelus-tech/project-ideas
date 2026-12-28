import { computeOverlapAt } from "@/lib/match-expiry";

/** True when this pair/track overlap is a new shared listen, not a stale re-import. */
export function isNewSharedListen(
  priorOverlapAt: string | null | undefined,
  myPlayedAt: Date | string,
  peerPlayedAt: Date | string,
  graceMs = 30_000,
): boolean {
  if (!priorOverlapAt) return true;
  const priorMs = new Date(priorOverlapAt).getTime();
  const nextMs = computeOverlapAt(myPlayedAt, peerPlayedAt).getTime();
  return nextMs > priorMs + graceMs;
}