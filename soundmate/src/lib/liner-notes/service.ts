import type { SupabaseClient } from "@supabase/supabase-js";
import { buildLinerNoteCards } from "@/lib/liner-notes/build-cards";
import {
  isLinerNotesFresh,
  isMissingLinerNotesTable,
  type LinerNotesRow,
} from "@/lib/liner-notes/db";
import { lookupMusicBrainz } from "@/lib/liner-notes/musicbrainz";
import { fetchSpotifyTrackMeta } from "@/lib/liner-notes/spotify-track";
import type { LinerNotesPayload } from "@/lib/liner-notes/types";
import { fetchWikipediaStory } from "@/lib/liner-notes/wikipedia";
import { normalizeSpotifyTrackId } from "@/lib/track-id";

export async function getTrackLinerNotes(
  supabase: SupabaseClient,
  trackIdInput: string,
  accessToken: string | null,
  trackHint?: { name?: string | null; artist?: string | null },
): Promise<LinerNotesPayload> {
  const trackId = normalizeSpotifyTrackId(trackIdInput);
  if (!trackId) {
    return { trackId: trackIdInput, status: "empty", cards: [] };
  }

  const { data: cached, error: readError } = await supabase
    .from("track_liner_notes")
    .select("*")
    .eq("track_id", trackId)
    .maybeSingle();

  if (isMissingLinerNotesTable(readError)) {
    return {
      trackId,
      status: "empty",
      cards: [],
      degraded: true,
    };
  }

  if (cached && isLinerNotesFresh(cached as LinerNotesRow)) {
    const row = cached as LinerNotesRow;
    return {
      trackId,
      status: row.status,
      cards: row.cards ?? [],
      refreshedAt: row.refreshed_at,
    };
  }

  let title = trackHint?.name ?? null;
  let artist = trackHint?.artist ?? null;
  let isrc: string | null = null;

  if (accessToken) {
    const spotify = await fetchSpotifyTrackMeta(accessToken, trackId);
    if (spotify) {
      title = title ?? spotify.name;
      artist = artist ?? spotify.artist;
      isrc = spotify.isrc;
    }
  }

  let status: LinerNotesPayload["status"] = "empty";
  let cards: LinerNotesPayload["cards"] = [];
  let musicbrainzRecordingId: string | null = null;
  let wikidataId: string | null = null;

  try {
    const mb = await lookupMusicBrainz({ isrc, title, artist });
    if (mb) {
      musicbrainzRecordingId = mb.recordingId;
      wikidataId = mb.wikidataId;
    }

    const wiki = await fetchWikipediaStory({
      wikidataId: mb?.wikidataId,
      title,
      artist,
    });

    cards = buildLinerNoteCards({
      recording: mb?.recording,
      storyLine: wiki.line,
      storyUrl: wiki.url,
      credits: mb?.credits,
      relationships: mb?.relationships,
    });
    status = cards.length > 0 ? "ready" : "empty";
  } catch {
    status = "error";
    cards = [];
  }

  const upsertRow = {
    track_id: trackId,
    isrc,
    musicbrainz_recording_id: musicbrainzRecordingId,
    wikidata_id: wikidataId,
    cards,
    status,
    refreshed_at: new Date().toISOString(),
  };

  const { error: writeError } = await supabase
    .from("track_liner_notes")
    .upsert(upsertRow, { onConflict: "track_id" });

  if (isMissingLinerNotesTable(writeError)) {
    return {
      trackId,
      status,
      cards,
      degraded: true,
    };
  }

  return {
    trackId,
    status,
    cards,
    refreshedAt: upsertRow.refreshed_at,
  };
}