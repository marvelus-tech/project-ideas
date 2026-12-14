import type { MatchCardData } from "@/components/match-card";

/** Stable compare so React can keep the same array reference when nothing changed. */
export function matchesListsEqual(
  a: MatchCardData[],
  b: MatchCardData[],
): boolean {
  if (a.length !== b.length) return false;
  const sortById = (list: MatchCardData[]) =>
    [...list].sort((x, y) => x.id.localeCompare(y.id));
  const left = sortById(a);
  const right = sortById(b);
  return left.every((m, i) => JSON.stringify(m) === JSON.stringify(right[i]));
}