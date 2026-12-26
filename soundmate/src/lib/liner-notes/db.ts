import type { LinerNoteCard, LinerNotesStatus } from "@/lib/liner-notes/types";

export type LinerNotesRow = {
  track_id: string;
  isrc: string | null;
  musicbrainz_recording_id: string | null;
  wikidata_id: string | null;
  cards: LinerNoteCard[];
  status: LinerNotesStatus;
  refreshed_at: string;
};

const FRESH_MS = 30 * 24 * 60 * 60 * 1000;
const EMPTY_RETRY_MS = 7 * 24 * 60 * 60 * 1000;

export function isLinerNotesFresh(row: LinerNotesRow): boolean {
  const age = Date.now() - new Date(row.refreshed_at).getTime();
  if (row.status === "empty") return age < EMPTY_RETRY_MS;
  if (row.status === "error") return age < EMPTY_RETRY_MS;
  return age < FRESH_MS;
}

export function isMissingLinerNotesTable(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("track_liner_notes") && msg.includes("does not exist");
}

export function isMissingFeedbackTable(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("user_feedback") && msg.includes("does not exist");
}