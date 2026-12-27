import type { ChatMessage } from "@/components/chat/chat-message-list";
import type { ChatThreadMeta } from "@/components/chat/chat-thread-header";
import {
  EXAMPLE_TRACK_ART,
  exampleConnections,
  exampleHeroMatch,
} from "@/lib/example-fixtures";
import type { Personal24hSummary } from "@/lib/personal-listening-summary";

export const DEMO_CONNECTION_ID = "example-thread";
export const DEMO_SELF_ID = "demo-self";

export const exampleChatMeta: ChatThreadMeta = {
  active: true,
  peer: {
    display_name: "Aiko",
    avatar_url: null,
    country: {
      code: "JP",
      name: "Japan",
      flag: "🇯🇵",
      listeningLine: "Example listener in Osaka",
    },
  },
  track: {
    id: "example-midnight",
    name: "Midnight Drive",
    artist: "Static Bloom",
    art: EXAMPLE_TRACK_ART.midnight,
  },
};

export const exampleChatMessages: ChatMessage[] = [
  {
    id: "ex-msg-1",
    sender_id: "demo-peer",
    body: "Hey — we matched on Midnight Drive last night.",
    created_at: new Date(Date.now() - 3_600_000 * 5).toISOString(),
  },
  {
    id: "ex-msg-2",
    sender_id: DEMO_SELF_ID,
    body: "That outro hit different. Felt like we were in the same room.",
    created_at: new Date(Date.now() - 3_600_000 * 4.5).toISOString(),
  },
  {
    id: "ex-msg-3",
    sender_id: "demo-peer",
    body: "Osaka was 2am. What time was it for you?",
    created_at: new Date(Date.now() - 3_600_000 * 4).toISOString(),
  },
  {
    id: "ex-msg-4",
    sender_id: DEMO_SELF_ID,
    body: "Same hour on my side. Async overlap is weird like that.",
    created_at: new Date(Date.now() - 3_600_000 * 3).toISOString(),
  },
];

export const examplePersonal24hSummary: Personal24hSummary = {
  hasPlays: true,
  mostReplayed: {
    trackId: "example-glasshouse",
    trackName: exampleHeroMatch.track.title,
    artistName: exampleHeroMatch.track.artist,
    albumArtUrl: EXAMPLE_TRACK_ART.glasshouse,
    playCount: 3,
  },
  pulse: {
    totalTracks: 14,
    uniqueArtists: 9,
    nearMissCount: 2,
  },
  eraSpan: { oldestYear: 1998, newestYear: 2024 },
};

export const example24hStrip = [
  { art: EXAMPLE_TRACK_ART.glasshouse, plays: 3, title: "Glasshouse" },
  { art: EXAMPLE_TRACK_ART.midnight, plays: 2, title: "Midnight Drive" },
  { art: EXAMPLE_TRACK_ART.papersun, plays: 2, title: "Paper Sun" },
  { art: EXAMPLE_TRACK_ART.fern, plays: 1, title: "Fern" },
] as const;

export function demoConnectionListItem() {
  const c = exampleConnections[0]!;
  return {
    id: DEMO_CONNECTION_ID,
    peer: { display_name: c.peerName, avatar_url: null },
    lastMessage: { body: c.lastMessage, created_at: new Date().toISOString() },
    track: {
      name: c.trackName,
      artist: c.trackArtist,
      art: c.art,
    },
    active: true,
  };
}