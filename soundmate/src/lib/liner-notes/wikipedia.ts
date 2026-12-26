const WIKI_API = "https://en.wikipedia.org/api/rest_v1/page/summary";
const WIKIDATA_API = "https://www.wikidata.org/w/api.php";

export async function fetchWikipediaStory(input: {
  wikidataId?: string | null;
  title?: string | null;
  artist?: string | null;
}): Promise<{ line: string | null; url: string | null }> {
  let pageTitle = input.title?.trim() ?? null;

  if (input.wikidataId) {
    const resolved = await resolveWikipediaTitleFromWikidata(input.wikidataId);
    if (resolved) pageTitle = resolved;
  }

  if (!pageTitle && input.title && input.artist) {
    pageTitle = `${input.title} (${input.artist} song)`;
  }

  if (!pageTitle) return { line: null, url: null };

  const summary = await fetchSummary(pageTitle);
  if (summary) return summary;

  if (input.title && input.artist && pageTitle !== input.title) {
    return fetchSummary(`${input.title} (${input.artist} song)`);
  }

  return { line: null, url: null };
}

async function resolveWikipediaTitleFromWikidata(
  wikidataId: string,
): Promise<string | null> {
  const params = new URLSearchParams({
    action: "wbgetentities",
    ids: wikidataId,
    props: "sitelinks",
    format: "json",
    origin: "*",
  });
  const res = await fetch(`${WIKIDATA_API}?${params.toString()}`);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    entities?: Record<
      string,
      { sitelinks?: { enwiki?: { title?: string } } }
    >;
  };
  return data.entities?.[wikidataId]?.sitelinks?.enwiki?.title ?? null;
}

async function fetchSummary(
  title: string,
): Promise<{ line: string | null; url: string | null }> {
  const encoded = encodeURIComponent(title.replace(/ /g, "_"));
  const res = await fetch(`${WIKI_API}/${encoded}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 0 },
  });
  if (!res.ok) return { line: null, url: null };
  const data = (await res.json()) as {
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
  };
  const extract = data.extract?.trim();
  if (!extract) return { line: null, url: null };
  const sentence = firstSubstantiveSentence(extract);
  const url = data.content_urls?.desktop?.page ?? null;
  return { line: sentence, url };
}

export function firstSubstantiveSentence(text: string): string | null {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const parts = cleaned.split(/(?<=[.!?])\s+/);
  for (const part of parts) {
    const t = part.trim();
    if (t.length >= 40 && t.length <= 280) return t.endsWith(".") ? t : `${t}.`;
  }
  const slice = cleaned.slice(0, 240).trim();
  if (slice.length < 30) return null;
  return slice.endsWith(".") ? slice : `${slice}…`;
}