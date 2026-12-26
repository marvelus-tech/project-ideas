export type LinerNoteSource = { name: string; url?: string };

export type LinerNoteCardKind =
  | "recording"
  | "story"
  | "credits"
  | "relationship";

export type LinerNoteCard = {
  kind: LinerNoteCardKind;
  label: string;
  index: string;
  text: string;
  sources: LinerNoteSource[];
};

export type LinerNotesStatus = "ready" | "empty" | "error";

export type LinerNotesPayload = {
  trackId: string;
  status: LinerNotesStatus;
  cards: LinerNoteCard[];
  refreshedAt?: string;
  degraded?: boolean;
};