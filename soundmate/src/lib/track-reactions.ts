import { formatRelativeAge } from "@/lib/listening-feed";

export const TRACK_REACTIONS = ["save", "fire", "put_me_on"] as const;
export type TrackReactionKind = (typeof TRACK_REACTIONS)[number];

export type TrackReactionRow = {
  id: string;
  connection_id: string;
  sender_id: string;
  track_id: string;
  track_name: string | null;
  artist_name: string | null;
  reaction: TrackReactionKind;
  created_at: string;
};

export function isTrackReactionKind(v: unknown): v is TrackReactionKind {
  return (
    typeof v === "string" &&
    (TRACK_REACTIONS as readonly string[]).includes(v)
  );
}

export function reactionLabel(kind: TrackReactionKind): string {
  switch (kind) {
    case "save":
      return "saved";
    case "fire":
      return "🔥";
    case "put_me_on":
      return "put you on";
    default:
      return kind;
  }
}

export function putMeOnPrefill(trackName: string | null): string {
  const title = trackName?.trim() || "this";
  return `Put me on to ${title}`;
}

export function reactionReplyPrefill(
  peerName: string,
  kind: TrackReactionKind,
  trackName: string | null,
): string {
  const title = trackName?.trim() || "that track";
  if (kind === "put_me_on") {
    return `Yes — ${title} is a great pick. What else should I hear?`;
  }
  const verb = kind === "save" ? "saved" : "reacted 🔥 to";
  return `Saw you ${verb} ${title} — same vibe.`;
}

export function isMissingTrackReactionsTable(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("track_reactions") && msg.includes("does not exist");
}

export function formatReactionActivityLine(input: {
  peerName: string;
  kind: TrackReactionKind;
  trackName: string | null;
  createdAt: string;
  now?: number;
}): string {
  const title = input.trackName?.trim() || "a track";
  const label =
    input.kind === "fire"
      ? "reacted 🔥 to"
      : input.kind === "save"
        ? "saved"
        : "wants you on";
  const age = formatRelativeAge(input.createdAt, input.now);
  return `${input.peerName} ${label} ${title} · ${age}`;
}