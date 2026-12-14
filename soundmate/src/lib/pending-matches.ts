import { isExpired } from "@/lib/match-expiry";

export type MatchBadgeRow = {
  status: string;
  expiresAt?: string | null;
};

/** Same visibility rules as GET /api/matches list (pending, not expired). */
export function countPendingMatches(matches: MatchBadgeRow[]): number {
  return matches.filter(
    (m) => m.status === "pending" && m.expiresAt && !isExpired(m.expiresAt),
  ).length;
}