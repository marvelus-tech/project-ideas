import type { MatchCardData } from "@/components/match-card";

const now = Date.now();

function expiresIn(hours: number): string {
  return new Date(now + hours * 60 * 60 * 1000).toISOString();
}

function overlapAgo(hours: number): string {
  return new Date(now - hours * 60 * 60 * 1000).toISOString();
}

/** Three pending periods + one connected row for UI screenshots. */
export function buildMatchesDemoFixtures(): MatchCardData[] {
  return [
    {
      id: "demo-recent",
      status: "pending",
      myStatus: "pending",
      theirStatus: "pending",
      matchPeriod: "recent",
      overlapAt: overlapAgo(4),
      expiresAt: expiresIn(68),
      track: {
        id: "3n3Ppam7vgaVa1iaRUpHlk",
        name: "Mr. Brightside",
        artist: "The Killers",
        art: "https://i.scdn.co/image/ab67616d0000b273ccedef2416b5478394898379",
      },
      peer: { display_name: "Alex", avatar_url: null },
    },
    {
      id: "demo-previous",
      status: "pending",
      myStatus: "pending",
      theirStatus: "accepted",
      matchPeriod: "previous",
      overlapAt: overlapAgo(30),
      expiresAt: expiresIn(42),
      track: {
        id: "0bYg9bo50gSsPK3Xb1XMJq",
        name: "Get Lucky",
        artist: "Daft Punk",
        art: "https://i.scdn.co/image/ab67616d0000b2732ad62584ec5a2de742e1b8ac",
      },
      peer: { display_name: "Sam", avatar_url: null },
    },
    {
      id: "demo-older",
      status: "pending",
      myStatus: "accepted",
      theirStatus: "pending",
      matchPeriod: "older",
      overlapAt: overlapAgo(55),
      expiresAt: expiresIn(17),
      track: {
        id: "1C2QJNGhtbpVEvBG6f3C4q",
        name: "Redbone",
        artist: "Childish Gambino",
        art: "https://i.scdn.co/image/ab67616d0000b273cf92abc1bb4c4d63ecdbdfc4",
      },
      peer: { display_name: "Jamie", avatar_url: null },
    },
    {
      id: "demo-connected",
      status: "connected",
      myStatus: "accepted",
      theirStatus: "accepted",
      connectionId: "demo-chat-1",
      overlapAt: overlapAgo(60),
      expiresAt: expiresIn(12),
      track: {
        id: "6habFhsOpGty7sDCrd0Oj5",
        name: "Nightcall",
        artist: "Kavinsky",
        art: "https://i.scdn.co/image/ab67616d0000b273489cce13f87781b4282bc6f8",
      },
      peer: { display_name: "Riley", avatar_url: null },
    },
  ];
}