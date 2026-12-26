import type { LinerNoteCard, LinerNoteSource } from "@/lib/liner-notes/types";

const MB_SOURCE: LinerNoteSource = {
  name: "MusicBrainz",
  url: "https://musicbrainz.org/",
};
const WIKI_SOURCE: LinerNoteSource = {
  name: "Wikipedia",
  url: "https://www.wikipedia.org/",
};

export type RecordingFacts = {
  firstReleaseYear?: number | null;
  albumTitle?: string | null;
  label?: string | null;
  place?: string | null;
};

export type CreditFacts = {
  writers?: string[];
  producers?: string[];
  performers?: string[];
  featured?: string[];
};

export type RelationshipFacts = {
  sampledBy?: string[];
  covers?: string[];
  remixOf?: string | null;
};

export function buildLinerNoteCards(input: {
  recording?: RecordingFacts | null;
  storyLine?: string | null;
  storyUrl?: string | null;
  credits?: CreditFacts | null;
  relationships?: RelationshipFacts | null;
}): LinerNoteCard[] {
  const cards: LinerNoteCard[] = [];

  const recordingText = formatRecordingCard(input.recording);
  if (recordingText) {
    cards.push({
      kind: "recording",
      label: "Recording & release",
      index: "01",
      text: recordingText,
      sources: [MB_SOURCE],
    });
  }

  const story = input.storyLine?.trim();
  if (story) {
    const sources: LinerNoteSource[] = [
      { name: "Wikipedia", url: input.storyUrl ?? WIKI_SOURCE.url },
    ];
    cards.push({
      kind: "story",
      label: "Surprising story",
      index: "02",
      text: story,
      sources,
    });
  }

  const creditsText = formatCreditsCard(input.credits);
  if (creditsText) {
    const sources: LinerNoteSource[] = [MB_SOURCE];
    if (story) sources.push(WIKI_SOURCE);
    cards.push({
      kind: "credits",
      label: "Credits & lineage",
      index: "03",
      text: creditsText,
      sources,
    });
  }

  const relText = formatRelationshipCard(input.relationships);
  if (relText && cards.length < 4) {
    cards.push({
      kind: "relationship",
      label: "Lineage",
      index: "04",
      text: relText,
      sources: [MB_SOURCE],
    });
  }

  return cards.slice(0, 4);
}

function formatRecordingCard(facts?: RecordingFacts | null): string | null {
  if (!facts) return null;
  const parts: string[] = [];
  if (facts.albumTitle) {
    parts.push(`Album: ${facts.albumTitle}`);
  }
  if (facts.firstReleaseYear) {
    parts.push(`First released ${facts.firstReleaseYear}`);
  }
  if (facts.label) {
    parts.push(`Label: ${facts.label}`);
  }
  if (facts.place) {
    parts.push(`Recorded at ${facts.place}`);
  }
  if (parts.length === 0) return null;
  return parts.join(". ") + ".";
}

function formatCreditsCard(credits?: CreditFacts | null): string | null {
  if (!credits) return null;
  const parts: string[] = [];
  const writers = uniqueNames(credits.writers);
  const producers = uniqueNames(credits.producers);
  const performers = uniqueNames(credits.performers);
  const featured = uniqueNames(credits.featured);

  if (writers.length) parts.push(`Written by ${joinNames(writers)}`);
  if (producers.length) parts.push(`Produced by ${joinNames(producers)}`);
  if (featured.length) parts.push(`Featuring ${joinNames(featured)}`);
  else if (performers.length) parts.push(`Performed by ${joinNames(performers)}`);

  if (parts.length === 0) return null;
  return parts.join(". ") + ".";
}

function formatRelationshipCard(rel?: RelationshipFacts | null): string | null {
  if (!rel) return null;
  const parts: string[] = [];
  const sampledBy = uniqueNames(rel.sampledBy);
  const covers = uniqueNames(rel.covers);
  if (rel.remixOf) parts.push(`Remix of ${rel.remixOf}`);
  if (sampledBy.length) parts.push(`Sampled by ${joinNames(sampledBy)}`);
  if (covers.length) parts.push(`Covered by ${joinNames(covers)}`);
  if (parts.length === 0) return null;
  return parts.join(". ") + ".";
}

function uniqueNames(names?: string[]): string[] {
  if (!names?.length) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of names) {
    const t = n.trim();
    if (!t) continue;
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out.slice(0, 6);
}

function joinNames(names: string[]): string {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function pickIcebreakerCard(
  cards: LinerNoteCard[],
  trackName?: string | null,
): { text: string; card: LinerNoteCard } | null {
  const order: LinerNoteCard["kind"][] = [
    "story",
    "credits",
    "recording",
    "relationship",
  ];
  for (const kind of order) {
    const card = cards.find((c) => c.kind === kind);
    if (!card) continue;
    const title = trackName?.trim();
    const prefix = title
      ? `You both played ${title} — did you know `
      : "Did you know ";
    const fact = card.text.replace(/\.$/, "");
    return { text: `${prefix}${fact.toLowerCase()}?`, card };
  }
  return null;
}

export function formatIcebreakerForMatch(
  icebreaker: { text: string },
): string {
  return icebreaker.text;
}