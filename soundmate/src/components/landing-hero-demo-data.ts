/** Marketing-only demo sequences (fictional people, chart artwork on disk). */

export type LandingHeroListener = {
  name: string;
  city: string;
  avatarSrc: string;
  avatarSeed: string;
};

export type LandingHeroScene = {
  id: string;
  trackTitle: string;
  artist: string;
  coverSrc: string;
  coverAttribution: string;
  spotifyTrackUrl?: string;
  playing: LandingHeroListener;
  matches: LandingHeroListener[];
};

export const LANDING_HERO_ATTRIBUTION = {
  avatars:
    "Listener photos are fictional characters; portraits generated with DiceBear Personas ( dicebear.com ), not real people.",
  disclaimer:
    "Example match flow only. Artists and labels are not affiliated with Syncdify.",
} as const;

export const landingHeroScenes: LandingHeroScene[] = [
  {
    id: "ordinary",
    trackTitle: "Ordinary",
    artist: "Alex Warren",
    coverSrc: "/landing/covers/ordinary.jpg",
    coverAttribution:
      "Album art from Spotify embed preview ( track 4t6qMeHgbxWod2SLokiSQp ); © Alex Warren / label.",
    spotifyTrackUrl: "https://open.spotify.com/track/4t6qMeHgbxWod2SLokiSQp",
    playing: {
      name: "Jordan",
      city: "Austin",
      avatarSrc: "/landing/avatars/jordan-austin.png",
      avatarSeed: "jordan-austin",
    },
    matches: [
      {
        name: "Priya",
        city: "Mumbai",
        avatarSrc: "/landing/avatars/priya-mumbai.png",
        avatarSeed: "priya-mumbai",
      },
      {
        name: "Elena",
        city: "Madrid",
        avatarSrc: "/landing/avatars/elena-madrid.png",
        avatarSeed: "elena-madrid",
      },
      {
        name: "Sam",
        city: "Chicago",
        avatarSrc: "/landing/avatars/sam-chicago.png",
        avatarSeed: "sam-chicago",
      },
    ],
  },
  {
    id: "fate-of-ophelia",
    trackTitle: "The Fate of Ophelia",
    artist: "Taylor Swift",
    coverSrc: "/landing/covers/fate-of-ophelia.jpg",
    coverAttribution:
      "Album art via MusicBrainz Cover Art Archive ( release referenced in Taylor Swift catalog ); © rights holders.",
    spotifyTrackUrl: "https://open.spotify.com/track/2FA15N6gF8UD5Ax89JoTBi",
    playing: {
      name: "Nina",
      city: "Stockholm",
      avatarSrc: "/landing/avatars/nina-stockholm.png",
      avatarSeed: "nina-stockholm",
    },
    matches: [
      {
        name: "Lucas",
        city: "Lisbon",
        avatarSrc: "/landing/avatars/lucas-lisbon.png",
        avatarSeed: "lucas-lisbon",
      },
      {
        name: "Sam",
        city: "Chicago",
        avatarSrc: "/landing/avatars/sam-chicago.png",
        avatarSeed: "sam-chicago",
      },
    ],
  },
  {
    id: "golden",
    trackTitle: "Golden",
    artist: "HUNTR/X",
    coverSrc: "/landing/covers/golden.jpg",
    coverAttribution:
      "Album art from Spotify embed preview ( track 1CPZ5BxNNd0n0nF4Orb9JS ); © Visva/Republic/Netflix.",
    spotifyTrackUrl: "https://open.spotify.com/track/1CPZ5BxNNd0n0nF4Orb9JS",
    playing: {
      name: "Elena",
      city: "Madrid",
      avatarSrc: "/landing/avatars/elena-madrid.png",
      avatarSeed: "elena-madrid",
    },
    matches: [
      {
        name: "Jordan",
        city: "Austin",
        avatarSrc: "/landing/avatars/jordan-austin.png",
        avatarSeed: "jordan-austin",
      },
      {
        name: "Priya",
        city: "Mumbai",
        avatarSrc: "/landing/avatars/priya-mumbai.png",
        avatarSeed: "priya-mumbai",
      },
      {
        name: "Nina",
        city: "Stockholm",
        avatarSrc: "/landing/avatars/nina-stockholm.png",
        avatarSeed: "nina-stockholm",
      },
    ],
  },
];