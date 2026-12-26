import {
  collapseListeningRuns,
  type CollapsedListeningItem,
  type ListeningEventRow,
} from "@/lib/listening-feed";

export type Personal24hSummary = {
  hasPlays: boolean;
  mostReplayed: {
    trackId: string;
    trackName: string | null;
    artistName: string | null;
    albumArtUrl: string | null;
    playCount: number;
  } | null;
  eraSpan: { oldestYear: number; newestYear: number } | null;
  pulse: {
    totalTracks: number;
    uniqueArtists: number;
    nearMissCount: number;
  };
};

export function buildPersonal24hSummary(input: {
  events: ListeningEventRow[];
  linerYearsByTrack: Map<string, number | null>;
  nearMissCount: number;
}): Personal24hSummary {
  const collapsed = collapseListeningRuns(input.events);
  if (collapsed.length === 0) {
    return {
      hasPlays: false,
      mostReplayed: null,
      eraSpan: null,
      pulse: {
        totalTracks: 0,
        uniqueArtists: 0,
        nearMissCount: input.nearMissCount,
      },
    };
  }

  const mostReplayed = pickMostReplayed(collapsed);
  const eraSpan = computeEraSpan(collapsed, input.linerYearsByTrack);
  const pulse = computePulse(collapsed, input.nearMissCount);

  return {
    hasPlays: true,
    mostReplayed,
    eraSpan,
    pulse,
  };
}

function pickMostReplayed(
  items: CollapsedListeningItem[],
): Personal24hSummary["mostReplayed"] {
  let best = items[0]!;
  for (const item of items) {
    if (item.playCount > best.playCount) best = item;
    else if (
      item.playCount === best.playCount &&
      new Date(item.lastSeenAt).getTime() >
        new Date(best.lastSeenAt).getTime()
    ) {
      best = item;
    }
  }
  return {
    trackId: best.trackId,
    trackName: best.trackName,
    artistName: best.artistName,
    albumArtUrl: best.albumArtUrl,
    playCount: best.playCount,
  };
}

function computeEraSpan(
  items: CollapsedListeningItem[],
  linerYearsByTrack: Map<string, number | null>,
): Personal24hSummary["eraSpan"] {
  const years: number[] = [];
  for (const item of items) {
    const y = linerYearsByTrack.get(item.trackId);
    if (typeof y === "number" && y >= 1900 && y <= 2100) years.push(y);
  }
  if (years.length < 2) return null;
  return { oldestYear: Math.min(...years), newestYear: Math.max(...years) };
}

function computePulse(
  items: CollapsedListeningItem[],
  nearMissCount: number,
): Personal24hSummary["pulse"] {
  const artists = new Set<string>();
  for (const item of items) {
    const a = item.artistName?.trim().toLowerCase();
    if (a) artists.add(a);
  }
  return {
    totalTracks: items.length,
    uniqueArtists: artists.size,
    nearMissCount,
  };
}
