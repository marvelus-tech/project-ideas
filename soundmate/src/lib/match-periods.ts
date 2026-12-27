import { MATCH_CONNECT_WINDOW_MS, MATCH_WINDOW_MS } from "@/lib/constants";

export type MatchPeriodId = "recent" | "previous" | "older";

export const MATCH_PERIOD_LABELS: Record<MatchPeriodId, string> = {
  recent: "Last 24 hours",
  previous: "Previous 24 hours",
  older: "Earlier (up to 72 hours)",
};

/** Bucket for grouping pending matches in the UI (based on overlap_at). */
export function matchPeriodForOverlap(
  overlapAt: string | null | undefined,
  createdAt: string,
  now = Date.now(),
): MatchPeriodId {
  const basis = overlapAt ?? createdAt;
  const ageMs = now - new Date(basis).getTime();
  if (ageMs < MATCH_WINDOW_MS) return "recent";
  if (ageMs < MATCH_WINDOW_MS * 2) return "previous";
  return "older";
}

export function overlapStillVisible(
  overlapAt: string | null | undefined,
  createdAt: string,
  now = Date.now(),
): boolean {
  const basis = overlapAt ?? createdAt;
  const ageMs = now - new Date(basis).getTime();
  return ageMs >= 0 && ageMs <= MATCH_CONNECT_WINDOW_MS;
}

export const MATCH_PERIOD_ORDER: MatchPeriodId[] = [
  "recent",
  "previous",
  "older",
];