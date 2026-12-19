"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useMarketingMenuOptional } from "@/components/marketing-menu-context";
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
          var(--surface-void)
        `,
      }}
      aria-hidden
    />
  );
}

export function VisualizerBackdrop() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const menuCtx = useMarketingMenuOptional();
  const menuOpen = isLanding && (menuCtx?.open ?? false);
  const isChatThread = /^\/chat\/[^/]+$/.test(pathname);
  const isAppRoute =
    pathname.startsWith("/home") ||
    pathname.startsWith("/matches") ||
    pathname.startsWith("/chat") ||
    pathname.startsWith("/settings");

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  const profile =
    typeof window !== "undefined" ? getVisualizerDeviceProfile() : { enableWebGL: true };

  const showWebGL = !reducedMotion && profile.enableWebGL;

  const canvasOpacity = menuOpen
    ? 0.06
    : isLanding
      ? 0.18
      : isChatThread
        ? 0.14
        : isAppRoute
          ? 0.22
          : 0.28;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      <div className="h-full w-full" style={{ opacity: canvasOpacity }}>
        {showWebGL ? <ButterchurnCanvas /> : <StaticVisualizerFallback />}
      </div>

      <div
        className="absolute inset-0"
        style={{
          background: isLanding
            ? `linear-gradient(
            180deg,
            oklch(0.06 0.01 145 / 0.88) 0%,
            oklch(0.06 0.01 145 / 0.9) 45%,
            oklch(0.05 0.01 145 / 0.94) 100%
          )`
            : `linear-gradient(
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
            ellipse ${isLanding ? "80%" : "85%"} ${isLanding ? "65%" : "70%"} at 50% 42%,
            transparent 35%,
            oklch(0.04 0.02 145 / ${isLanding ? "0.62" : "0.55"}) 100%
          )`,
        }}
      />
    </div>
  );
}