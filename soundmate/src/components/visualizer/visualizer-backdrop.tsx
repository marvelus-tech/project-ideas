"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { getVisualizerDeviceProfile } from "@/lib/visualizer/device-profile";

const ButterchurnCanvas = dynamic(
  () =>
    import("@/components/visualizer/butterchurn-canvas").then((m) => m.ButterchurnCanvas),
  { ssr: false },
);

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function StaticVisualizerFallback() {
  return (
    <div
      className="h-full w-full"
      style={{
        background: `
          radial-gradient(ellipse 70% 45% at 50% -10%, oklch(0.35 0.08 145 / 22%), transparent),
          radial-gradient(ellipse 50% 35% at 100% 20%, oklch(0.22 0.05 280 / 12%), transparent),
          oklch(0.12 0.01 260)
        `,
      }}
      aria-hidden
    />
  );
}

export function VisualizerBackdrop() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  const profile =
    typeof window !== "undefined" ? getVisualizerDeviceProfile() : { enableWebGL: true };

  const showWebGL = !reducedMotion && profile.enableWebGL;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      {showWebGL ? <ButterchurnCanvas /> : <StaticVisualizerFallback />}

      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(
            180deg,
            oklch(0.12 0.01 260 / 0.82) 0%,
            oklch(0.12 0.01 260 / 0.88) 50%,
            oklch(0.10 0.01 260 / 0.92) 100%
          )`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse 85% 70% at 50% 45%,
            transparent 40%,
            oklch(0.08 0.02 260 / 0.55) 100%
          )`,
        }}
      />
    </div>
  );
}