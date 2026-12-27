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
        art: "https://i.scdn.co/image/ab67706f00000002c414e7fbc147d72b6a054708",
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
        id: "69kOkLFBkxCzmbAFCgL6AG",
        name: "Get Lucky",
        artist: "Daft Punk",
        art: "https://i.scdn.co/image/ab67706f00000002da2715eab711154f6ed5b30",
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
        id: "0eGsygTp906u18L0Oimnem",
        name: "Redbone",
        artist: "Childish Gambino",
        art: "https://i.scdn.co/image/ab67706f00000002c9c555d92847765edc2c729",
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
        id: "2tDFeJ7aXC6dwxRthCqrwA",
        name: "Nightcall",
        artist: "Kavinsky",
        art: "https://i.scdn.co/image/ab67706f00000002a9b71716bdf5ccb67e4e694",
      },
      peer: { display_name: "Riley", avatar_url: null },
    },
  ];
}