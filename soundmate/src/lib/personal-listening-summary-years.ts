import type { LinerNoteCard } from "@/lib/liner-notes/types";

const FIRST_RELEASE_RE = /first released (\d{4})/i;

/** Pull release year from cached liner-note cards (recording card). */
export function parseReleaseYearFromLinerCards(
  cards: LinerNoteCard[],
): number | null {
  const recording = cards.find((c) => c.kind === "recording");
  if (!recording?.text) return null;
  const m = recording.text.match(FIRST_RELEASE_RE);
  if (!m) return null;
  const year = Number(m[1]);
  if (!Number.isFinite(year) || year < 1900 || year > 2100) return null;
  return year;
}