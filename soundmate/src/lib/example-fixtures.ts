import type { MatchCardData } from "@/components/match-card";

/** Paths to original placeholder art — not Spotify catalogue artwork. */
export const EXAMPLE_TRACK_ART = {
  glasshouse: "/example-tracks/glasshouse.png",
  midnight: "/example-tracks/midnight.png",
  papersun: "/example-tracks/papersun.png",
  fern: "/example-tracks/fern.png",
  lowtide: "/example-tracks/lowtide.png",
} as const;

export const EXAMPLE_LABEL = "Example data";

export const exampleHeroMatch = {
  headline: "You and someone in Lisbon",
  you: { initial: "Y", name: "You", city: "Melbourne", playedAt: "Played 9:42 PM" },
  someone: {
    initial: "S",
    name: "Someone",
    city: "Lisbon",
    playedAt: "Played 9:54 PM",
  },
  track: {
    title: "Glasshouse",
    artist: "Mira Vale",
    art: EXAMPLE_TRACK_ART.glasshouse,
  },
  summary: "Same song, 12 minutes apart.",
  detail: "Different city, same hour.",
  chips: ["Shared artist", "Late-night mood"] as const,
} as const;

export const exampleMatches: MatchCardData[] = [
  {
    id: "example-match-aiko",
    track: {
      id: "example-midnight",
      name: "Midnight Drive",
      artist: "Static Bloom",
      art: EXAMPLE_TRACK_ART.midnight,
    },
    myStatus: "pending",
    theirStatus: "accepted",
    status: "pending",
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
    expiresAt: new Date(Date.now() + 20 * 3600_000).toISOString(),
  },
  {
    id: "example-match-paper",
    track: {
      id: "example-papersun",
      name: "Paper Sun",
      artist: "Lumen Drift",
      art: EXAMPLE_TRACK_ART.papersun,
    },
    myStatus: "pending",
    theirStatus: "pending",
    status: "pending",
    peer: {
      display_name: "Example listener",
      avatar_url: null,
      country: {
        code: "DE",
        name: "Germany",
        flag: "🇩🇪",
        listeningLine: "Example listener in Berlin",
      },
    },
    expiresAt: new Date(Date.now() + 18 * 3600_000).toISOString(),
  },
];

export type ExampleConnectionPreview = {
  id: string;
  peerName: string;
  peerCity: string;
  lastMessage: string;
  trackName: string;
  trackArtist: string;
  art: string;
};

export const exampleConnections: ExampleConnectionPreview[] = [
  {
    id: "example-thread",
    peerName: "Aiko",
    peerCity: "Osaka",
    lastMessage: "That outro hit different last night.",
    trackName: "Midnight Drive",
    trackArtist: "Static Bloom",
    art: EXAMPLE_TRACK_ART.midnight,
  },
];