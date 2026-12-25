import { spotifyTrackWebUrl } from "@/lib/spotify-jam";

export const LISTENING_FEED_WINDOW_MS = 24 * 60 * 60 * 1000;
export const LISTENING_FEED_RAW_CAP = 600;
export const LISTENING_FEED_COLLAPSED_CAP = 60;
export const LISTENING_FEED_PAGE_DEFAULT = 20;
export const LISTENING_FEED_PAGE_MAX = 20;

export type ListeningEventRow = {
  track_id: string;
  track_name: string | null;
  artist_name: string | null;
  album_art_url: string | null;
  played_at: string;
};

export type CollapsedListeningItem = {
  trackId: string;
  trackName: string | null;
  artistName: string | null;
  albumArtUrl: string | null;
  playedAt: string;
  lastSeenAt: string;
  playCount: number;
};

export type ListeningFeedItem = CollapsedListeningItem & {
  sharedMatch: boolean;
  viewerAlsoPlayed: boolean;
  spotifyUrl: string;
};

export function windowStartIso(now = Date.now()): string {
  return new Date(now - LISTENING_FEED_WINDOW_MS).toISOString();
}

/** Removes exact duplicate rows (same track + same played_at) from poll/cron overlap. */
export function dedupeExactListeningRows(
  rows: ListeningEventRow[],
): ListeningEventRow[] {
  const seen = new Set<string>();
  const out: ListeningEventRow[] = [];
  for (const row of rows) {
    const key = `${row.track_id}\0${row.played_at}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}

/**
 * Collapse consecutive rows with the same track_id when ordered newest-first.
 * playedAt = earliest timestamp in the run; lastSeenAt = newest.
 */
export function collapseListeningRuns(
  rowsNewestFirst: ListeningEventRow[],
): CollapsedListeningItem[] {
  const rows = dedupeExactListeningRows(rowsNewestFirst);
  const items: CollapsedListeningItem[] = [];

  for (const row of rows) {
    const last = items[items.length - 1];
    if (last && last.trackId === row.track_id) {
      last.playCount += 1;
      last.playedAt = row.played_at;
    } else {
      items.push({
        trackId: row.track_id,
        trackName: row.track_name,
        artistName: row.artist_name,
        albumArtUrl: row.album_art_url,
        playedAt: row.played_at,
        lastSeenAt: row.played_at,
        playCount: 1,
      });
    }
  }
  return items;
}

export function enrichListeningItems(
  items: CollapsedListeningItem[],
  opts: {
    matchedTrackId: string | null;
    viewerTrackIds: Set<string>;
  },
): ListeningFeedItem[] {
  return items.map((item) => ({
    ...item,
    sharedMatch: Boolean(
      opts.matchedTrackId && item.trackId === opts.matchedTrackId,
    ),
    viewerAlsoPlayed: opts.viewerTrackIds.has(item.trackId),
    spotifyUrl: spotifyTrackWebUrl(item.trackId),
  }));
}

export function paginateCollapsedItems(
  items: CollapsedListeningItem[],
  cursor: string | null,
  limit: number,
): { page: CollapsedListeningItem[]; nextCursor: string | null } {
  const capped = items.slice(0, LISTENING_FEED_COLLAPSED_CAP);
  let start = 0;
  if (cursor) {
    const idx = capped.findIndex((i) => i.lastSeenAt === cursor);
    start = idx >= 0 ? idx + 1 : 0;
  }
  const page = capped.slice(start, start + limit);
  const hasMore =
    start + limit < capped.length && page.length === limit;
  return {
    page,
    nextCursor: hasMore ? page[page.length - 1]!.lastSeenAt : null,
  };
}

export function peerSharingVisible(peer: {
  share_24h_feed: boolean;
  share_24h_feed_consented_at: string | null;
  matching_enabled: boolean;
}): boolean {
  return (
    peer.matching_enabled &&
    peer.share_24h_feed === true &&
    peer.share_24h_feed_consented_at != null
  );
}

export function formatRelativeAge(iso: string, now = Date.now()): string {
  const t = new Date(iso).getTime();
  const diffMs = Math.max(0, now - t);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function mentionInChatText(item: {
  trackName: string | null;
  artistName: string | null;
  trackId: string;
}): string {
  const title = item.trackName ?? "this track";
  const artist = item.artistName ? ` by ${item.artistName}` : "";
  return `Listening to this? "${title}"${artist} ${spotifyTrackWebUrl(item.trackId)}`;
}