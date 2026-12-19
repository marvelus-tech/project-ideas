export type PresetSlug =
  | "waterfall"
  | "halcyon-dreams"
  | "flower-blossom"
  | "magma-crawl"
  | "starfish"
  | "potion-of-ink";

export type PresetPool = "calm" | "energy";

export const PRESET_POOL: Record<PresetSlug, PresetPool> = {
  waterfall: "calm",
  "halcyon-dreams": "calm",
  "flower-blossom": "calm",
  "magma-crawl": "energy",
  starfish: "energy",
  "potion-of-ink": "energy",
};

export const ALL_PRESET_SLUGS = Object.keys(PRESET_POOL) as PresetSlug[];

export function presetsInPool(pool: PresetPool): PresetSlug[] {
  return ALL_PRESET_SLUGS.filter((slug) => PRESET_POOL[slug] === pool);
}

export async function fetchPreset(slug: PresetSlug): Promise<Record<string, unknown>> {
  const res = await fetch(`/visualizer/presets/${slug}.json`);
  if (!res.ok) {
    throw new Error(`Failed to load preset ${slug}`);
  }
  return res.json();
}

export function shufflePresets(slugs: PresetSlug[], seed = Date.now()): PresetSlug[] {
  const copy = [...slugs];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}