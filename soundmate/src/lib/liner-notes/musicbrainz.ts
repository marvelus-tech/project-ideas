const MB_API = "https://musicbrainz.org/ws/2";
const USER_AGENT =
  process.env.MUSICBRAINZ_USER_AGENT ??
  "Syncdify/1.0 (https://syncdify.net; contact@syncdify.net)";

let lastRequestAt = 0;

async function mbFetch(path: string): Promise<unknown | null> {
  const now = Date.now();
  const wait = Math.max(0, 1100 - (now - lastRequestAt));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();

  const res = await fetch(`${MB_API}${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    next: { revalidate: 0 },
  });
  if (!res.ok) return null;
  return res.json();
}

type MbRecording = {
  id?: string;
  title?: string;
  "first-release-date"?: string;
  relations?: MbRelation[];
  releases?: MbRelease[];
};

type MbRelation = {
  type?: string;
  direction?: string;
  artist?: { name?: string };
  work?: { title?: string; relations?: MbRelation[] };
  recording?: { title?: string };
  place?: { name?: string };
  target?: string;
  url?: { resource?: string };
};

type MbRelease = {
  title?: string;
  date?: string;
  "label-info"?: { label?: { name?: string } }[];
};

export type MusicBrainzLookup = {
  recordingId: string | null;
  wikidataId: string | null;
  recording: import("@/lib/liner-notes/build-cards").RecordingFacts;
  credits: import("@/lib/liner-notes/build-cards").CreditFacts;
  relationships: import("@/lib/liner-notes/build-cards").RelationshipFacts;
};

export async function lookupMusicBrainz(input: {
  isrc?: string | null;
  title?: string | null;
  artist?: string | null;
}): Promise<MusicBrainzLookup | null> {
  let recording: MbRecording | null = null;

  if (input.isrc) {
    const data = (await mbFetch(
      `/isrc/${encodeURIComponent(input.isrc)}?inc=artists+releases+labels+recording-level-rels+work-rels&fmt=json`,
    )) as { recordings?: MbRecording[] } | null;
    recording = data?.recordings?.[0] ?? null;
  }

  if (!recording?.id && input.title && input.artist) {
    const q = `recording:"${escapeQuery(input.title)}" AND artist:"${escapeQuery(input.artist)}"`;
    const data = (await mbFetch(
      `/recording?query=${encodeURIComponent(q)}&limit=3&fmt=json`,
    )) as { recordings?: MbRecording[] } | null;
    recording = data?.recordings?.[0] ?? null;
    if (recording?.id) {
      const detail = (await mbFetch(
        `/recording/${recording.id}?inc=artists+releases+labels+recording-level-rels+work-rels&fmt=json`,
      )) as MbRecording | null;
      if (detail) recording = detail;
    }
  }

  if (!recording?.id) return null;

  const wikidataId = extractWikidataId(recording.relations);
  const release = recording.releases?.[0];
  const year = parseYear(
    recording["first-release-date"] ?? release?.date ?? null,
  );

  const credits = extractCredits(recording);
  const relationships = extractRelationships(recording);

  return {
    recordingId: recording.id,
    wikidataId,
    recording: {
      firstReleaseYear: year,
      albumTitle: release?.title ?? null,
      label: release?.["label-info"]?.[0]?.label?.name ?? null,
      place: extractPlace(recording.relations),
    },
    credits,
    relationships,
  };
}

function escapeQuery(s: string): string {
  return s.replace(/"/g, '\\"');
}

function parseYear(date: string | null): number | null {
  if (!date) return null;
  const m = date.match(/^(\d{4})/);
  return m ? Number(m[1]) : null;
}

function extractWikidataId(relations?: MbRelation[]): string | null {
  if (!relations) return null;
  for (const rel of relations) {
    const url = rel.url?.resource;
    if (url && url.includes("wikidata.org/wiki/Q")) {
      const id = url.split("/wiki/")[1];
      if (id) return id;
    }
  }
  return null;
}

function extractPlace(relations?: MbRelation[]): string | null {
  if (!relations) return null;
  for (const rel of relations) {
    if (rel.type === "recorded at" && rel.place?.name) return rel.place.name;
  }
  return null;
}

function extractCredits(recording: MbRecording) {
  const writers = new Set<string>();
  const producers = new Set<string>();
  const performers = new Set<string>();
  const featured = new Set<string>();

  const rels = recording.relations ?? [];
  for (const rel of rels) {
    const type = rel.type?.toLowerCase() ?? "";
    const name = rel.artist?.name;
    if (!name) continue;
    if (type.includes("composer") || type.includes("writer") || type.includes("lyricist")) {
      writers.add(name);
    } else if (type.includes("producer")) {
      producers.add(name);
    } else if (type.includes("vocals") || type.includes("performer")) {
      performers.add(name);
    }
  }

  for (const rel of rels) {
    const work = rel.work;
    if (!work?.relations) continue;
    for (const wr of work.relations) {
      const t = wr.type?.toLowerCase() ?? "";
      const n = wr.artist?.name;
      if (!n) continue;
      if (t.includes("composer") || t.includes("writer") || t.includes("lyricist")) {
        writers.add(n);
      }
    }
  }

  return {
    writers: [...writers],
    producers: [...producers],
    performers: [...performers],
    featured: [...featured],
  };
}

function extractRelationships(recording: MbRecording) {
  const sampledBy: string[] = [];
  const covers: string[] = [];
  let remixOf: string | null = null;

  for (const rel of recording.relations ?? []) {
    const type = rel.type?.toLowerCase() ?? "";
    const title = rel.recording?.title ?? rel.work?.title;
    if (type.includes("sample") && title) sampledBy.push(title);
    if (type.includes("cover") && title) covers.push(title);
    if (type.includes("remix") && title && !remixOf) remixOf = title;
  }

  return { sampledBy, covers, remixOf };
}

/** Test hook: reset throttle between unit tests. */
export function resetMusicBrainzThrottleForTests() {
  lastRequestAt = 0;
}