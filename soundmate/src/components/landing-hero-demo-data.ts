/** Marketing-only demo sequences (fictional people, Dec 2026 global chart context). */

export type LandingHeroListener = {
  name: string;
  city: string;
  avatarSrc: string;
  id: string;
};

export type LandingHeroScene = {
  id: string;
  trackTitle: string;
  artist: string;
  coverSrc: string;
  /** Ambient glow behind artwork (sampled / tuned to cover palette). */
  glowGradient: string;
  spotifyTrackUrl: string;
  playing: LandingHeroListener;
  matches: LandingHeroListener[];
};

export const LANDING_HERO_FOOTER_CREDITS =
  "Homepage example uses album art from Spotify embed previews (© respective rights holders) and fictional listener portraits (generated; not real people). Artists and labels are not affiliated with Syncdify.";

const people = {
  maya: {
    name: "Maya",
    city: "Portland",
    avatarSrc: "/landing/avatars/maya-portland.jpg",
    id: "maya-portland",
  },
  marcus: {
    name: "Marcus",
    city: "London",
    avatarSrc: "/landing/avatars/marcus-london.jpg",
    id: "marcus-london",
  },
  priya: {
    name: "Priya",
    city: "Mumbai",
    avatarSrc: "/landing/avatars/priya-mumbai.jpg",
    id: "priya-mumbai",
  },
  kenji: {
    name: "Kenji",
    city: "Tokyo",
    avatarSrc: "/landing/avatars/kenji-tokyo.jpg",
    id: "kenji-tokyo",
  },
  sofia: {
    name: "Sofia",
    city: "Barcelona",
    avatarSrc: "/landing/avatars/sofia-barcelona.jpg",
    id: "sofia-barcelona",
  },
  luca: {
    name: "Luca",
    city: "Berlin",
    avatarSrc: "/landing/avatars/luca-berlin.jpg",
    id: "luca-berlin",
  },
} as const satisfies Record<string, LandingHeroListener>;

/** Global weekly chart, week ending 24 Dec 2026 (Spotify / kworb.net). */
export const landingHeroScenes: LandingHeroScene[] = [
  {
    id: "last-christmas",
    trackTitle: "Last Christmas",
    artist: "Wham!",
    coverSrc: "/landing/covers/last-christmas.jpg",
    glowGradient:
      "radial-gradient(ellipse 80% 70% at 50% 38%, oklch(0.72 0.14 75 / 55%), oklch(0.55 0.12 25 / 25%), transparent 72%)",
    spotifyTrackUrl: "https://open.spotify.com/track/2FRnf9qhLbvw8fu4IBXx78",
    playing: people.marcus,
    matches: [people.maya, people.priya, people.luca],
  },
  {
    id: "stop-the-wedding",
    trackTitle: "Stop The Wedding!",
    artist: "Ashe",
    coverSrc: "/landing/covers/stop-the-wedding.jpg",
    glowGradient:
      "radial-gradient(ellipse 85% 72% at 50% 36%, oklch(0.68 0.12 15 / 50%), oklch(0.48 0.08 320 / 22%), transparent 74%)",
    spotifyTrackUrl: "https://open.spotify.com/track/3zOYmiNOuyDL0ClxJcEJ0T",
    playing: people.sofia,
    matches: [people.kenji, people.marcus, people.maya],
  },
  {
    id: "ordinary",
    trackTitle: "Ordinary",
    artist: "Alex Warren",
    coverSrc: "/landing/covers/ordinary.jpg",
    glowGradient:
      "radial-gradient(ellipse 82% 68% at 50% 40%, oklch(0.62 0.14 250 / 48%), oklch(0.45 0.1 25 / 20%), transparent 70%)",
    spotifyTrackUrl: "https://open.spotify.com/track/4t6qMeHgbxWod2SLokiSQp",
    playing: people.maya,
    matches: [people.sofia, people.priya, people.luca],
  },
];