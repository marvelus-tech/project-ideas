"use client";

import { useEffect, useRef } from "react";
import { createAmbientAudioDriver } from "@/lib/visualizer/ambient-audio";
import { getVisualizerDeviceProfile } from "@/lib/visualizer/device-profile";
import { mapFeaturesToMood, type TrackAudioFeatures } from "@/lib/visualizer/mood";
import {
  ALL_PRESET_SLUGS,
  fetchPreset,
  presetsInPool,
  shufflePresets,
  type PresetSlug,
} from "@/lib/visualizer/presets";
import { useTrackAudioFeatures } from "@/hooks/use-track-audio-features";
import { useVisualizerRouteProfile } from "@/components/visualizer/visualizer-route-context";
import { useVisualizerTrackId } from "@/components/visualizer/visualizer-track-context";

const DEFAULT_BLEND_SEC = 4;
const DEFAULT_ROTATION_MS = 75_000;

type MoodController = {
  applyMood: (features: TrackAudioFeatures | null) => void;
};

export function ButterchurnCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moodRef = useRef<MoodController | null>(null);
  const trackId = useVisualizerTrackId();
  const { features } = useTrackAudioFeatures(trackId);
  const { ambientPool, pauseAnimation } = useVisualizerRouteProfile();
  const ambientPoolRef = useRef(ambientPool);
  const pauseRef = useRef(pauseAnimation);

  ambientPoolRef.current = ambientPool;
  pauseRef.current = pauseAnimation;

  useEffect(() => {
    moodRef.current?.applyMood(features ?? null);
  }, [features, trackId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const profile = getVisualizerDeviceProfile();
    if (!profile.enableWebGL) return;

    let disposed = false;
    let visualizer: import("butterchurn").Visualizer | null = null;
    let audioCtx: AudioContext | null = null;
    let ambient: ReturnType<typeof createAmbientAudioDriver> | null = null;
    let raf = 0;
    let rotationTimer: ReturnType<typeof setTimeout> | null = null;
    let presetOrder = shufflePresets(ALL_PRESET_SLUGS);
    let presetIndex = 0;
    let moodRotationMs = DEFAULT_ROTATION_MS;
    let blendSec = DEFAULT_BLEND_SEC;
    let lastFrame = 0;
    const frameInterval = 1000 / profile.targetFps;
    let lastMoodKey = "";

    const onVisibility = () => {
      if (document.hidden || pauseRef.current) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        void audioCtx?.suspend();
      } else {
        void audioCtx?.resume();
        scheduleFrame();
      }
    };

    const loadNextPreset = async (slug?: PresetSlug) => {
      if (!visualizer || disposed) return;
      const nextSlug = slug ?? presetOrder[presetIndex % presetOrder.length];
      presetIndex += 1;
      try {
        const preset = await fetchPreset(nextSlug);
        if (!disposed && visualizer) {
          visualizer.loadPreset(preset, blendSec);
        }
      } catch {
        /* skip broken fetch */
      }
    };

    const scheduleRotation = () => {
      if (rotationTimer) clearTimeout(rotationTimer);
      const jitter = Math.round(moodRotationMs * (0.9 + Math.random() * 0.2));
      rotationTimer = setTimeout(() => {
        void loadNextPreset();
        scheduleRotation();
      }, jitter);
    };

    const applyMood = (f: TrackAudioFeatures | null) => {
      const moodKey = f
        ? `${f.energy.toFixed(2)}-${f.valence.toFixed(2)}-${f.tempo}`
        : "ambient";
      if (moodKey === lastMoodKey && f) return;
      lastMoodKey = moodKey;

      if (f) {
        const mood = mapFeaturesToMood(f);
        moodRotationMs = mood.rotationIntervalMs;
        blendSec = mood.blendTimeSec;
        ambient?.applyMood({
          baseFrequencyHz: mood.baseFrequencyHz,
          lfoRateHz: mood.lfoRateHz,
          secondaryGain: mood.secondaryGain,
        });
        presetOrder = shufflePresets(ALL_PRESET_SLUGS, mood.preferredSlug.length * 997);
        presetIndex = 0;
        void loadNextPreset(mood.preferredSlug);
      } else {
        moodRotationMs = DEFAULT_ROTATION_MS;
        blendSec = DEFAULT_BLEND_SEC;
        const poolSlugs = presetsInPool(ambientPoolRef.current);
        presetOrder = shufflePresets(
          poolSlugs.length > 0 ? poolSlugs : ALL_PRESET_SLUGS,
        );
        presetIndex = 0;
        ambient?.applyMood({
          baseFrequencyHz: ambientPoolRef.current === "energy" ? 88 : 72,
          lfoRateHz: ambientPoolRef.current === "energy" ? 0.18 : 0.12,
          secondaryGain: ambientPoolRef.current === "energy" ? 0.32 : 0.25,
        });
        void loadNextPreset(presetOrder[0] ?? "waterfall");
      }
      scheduleRotation();
    };

    moodRef.current = { applyMood };

    const resize = () => {
      if (!visualizer || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, profile.liteMode ? 1.25 : 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      visualizer.setRendererSize(w, h, { pixelRatio: dpr });
    };

    const scheduleFrame = () => {
      if (disposed || document.hidden || pauseRef.current) return;
      raf = requestAnimationFrame((t) => {
        if (t - lastFrame >= frameInterval) {
          lastFrame = t;
          visualizer?.render();
        }
        scheduleFrame();
      });
    };

    const resumeOnGesture = () => {
      void ambient?.resume();
    };

    const boot = async () => {
      const butterchurn = (await import("butterchurn")).default;
      if (disposed || !canvas) return;

      audioCtx = new AudioContext();
      ambient = createAmbientAudioDriver(audioCtx);
      visualizer = butterchurn.createVisualizer(audioCtx, canvas, {
        width: window.innerWidth,
        height: window.innerHeight,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      });
      visualizer.setInternalMeshSize(profile.meshWidth, profile.meshHeight);
      visualizer.setOutputAA(!profile.liteMode);
      visualizer.connectAudio(ambient.analyser);

      resize();
      lastMoodKey = "";
      applyMood(features ?? null);
      scheduleFrame();

      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pointerdown", resumeOnGesture, { once: true });
    };

    const idle =
      typeof requestIdleCallback !== "undefined"
        ? requestIdleCallback(() => void boot(), { timeout: 2000 })
        : setTimeout(() => void boot(), 400);

    return () => {
      disposed = true;
      moodRef.current = null;
      if (typeof cancelIdleCallback !== "undefined" && typeof idle === "number") {
        cancelIdleCallback(idle);
      } else {
        clearTimeout(idle as ReturnType<typeof setTimeout>);
      }
      if (rotationTimer) clearTimeout(rotationTimer);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", resumeOnGesture);
      ambient?.dispose();
      void audioCtx?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (pauseAnimation) {
      return;
    }
    moodRef.current?.applyMood(features ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambientPool, pauseAnimation]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      aria-hidden
      role="presentation"
    />
  );
}