import { EXAMPLE_TRACK_ART } from "@/lib/example-fixtures";

/** Placeholder art washes — not sampled from Spotify assets at runtime. */
const WASH_BY_PATH: Record<string, string> = {
  [EXAMPLE_TRACK_ART.glasshouse]:
    "radial-gradient(520px 300px at 18% 28%, rgba(150,70,210,0.28), transparent 70%), radial-gradient(420px 260px at 82% 22%, rgba(90,200,230,0.14), transparent 70%)",
  [EXAMPLE_TRACK_ART.midnight]:
    "radial-gradient(520px 280px at 12% 22%, rgba(150,70,210,0.26), transparent 70%), radial-gradient(380px 220px at 88% 40%, rgba(90,200,230,0.1), transparent 70%)",
  [EXAMPLE_TRACK_ART.papersun]:
    "radial-gradient(520px 280px at 10% 20%, rgba(232,140,60,0.22), transparent 70%)",
  [EXAMPLE_TRACK_ART.fern]:
    "radial-gradient(520px 280px at 10% 20%, rgba(80,170,80,0.2), transparent 70%)",
  [EXAMPLE_TRACK_ART.lowtide]:
    "radial-gradient(520px 280px at 10% 20%, rgba(64,140,200,0.22), transparent 70%)",
};

export function accentWashForArt(artUrl: string | null | undefined): string | undefined {
  if (!artUrl) return undefined;
  return WASH_BY_PATH[artUrl];
}