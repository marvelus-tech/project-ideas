import type { PresetPool, PresetSlug } from "@/lib/visualizer/presets";
import { presetsInPool } from "@/lib/visualizer/presets";

export type TrackAudioFeatures = {
  energy: number;
  valence: number;
  tempo: number;
  danceability: number;
  acousticness: number;
};

export type VisualizerMoodParams = {
  pool: PresetPool;
  preferredSlug: PresetSlug;
  rotationIntervalMs: number;
  blendTimeSec: number;
  lfoRateHz: number;
  baseFrequencyHz: number;
  secondaryGain: number;
};

const SLUG_BY_POOL: Record<PresetPool, PresetSlug> = {
  calm: "waterfall",
  energy: "magma-crawl",
};

export function pickPoolFromFeatures(features: TrackAudioFeatures): PresetPool {
  if (features.acousticness > 0.7) return "calm";
  if (features.valence < 0.35) return "calm";
  if (features.energy > 0.55 || features.valence > 0.65) return "energy";
  return features.danceability > 0.5 ? "energy" : "calm";
}

export function mapFeaturesToMood(features: TrackAudioFeatures): VisualizerMoodParams {
  const pool = pickPoolFromFeatures(features);
  const poolPresets = presetsInPool(pool);
  let preferredSlug = SLUG_BY_POOL[pool];

  if (pool === "calm" && features.valence > 0.55) {
    preferredSlug = "flower-blossom";
  } else if (pool === "energy" && features.danceability > 0.6) {
    preferredSlug = "potion-of-ink";
  } else if (pool === "energy" && features.energy < 0.7) {
    preferredSlug = "starfish";
  } else if (pool === "calm" && features.valence < 0.45) {
    preferredSlug = "halcyon-dreams";
  }

  if (!poolPresets.includes(preferredSlug)) {
    preferredSlug = poolPresets[0] ?? preferredSlug;
  }

  const energy = clamp01(features.energy);
  const dance = clamp01(features.danceability);
  const tempo = Number.isFinite(features.tempo) ? features.tempo : 120;

  return {
    pool,
    preferredSlug,
    rotationIntervalMs: Math.round(75_000 * (1.4 - energy * 0.5)),
    blendTimeSec: 2 + (1 - dance) * 3,
    lfoRateHz: 0.08 + energy * 0.22,
    baseFrequencyHz: clamp(tempo / 8, 40, 180),
    secondaryGain: 0.15 + dance * 0.35,
  };
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}