"use client";

import { useAppMenuOptional } from "@/components/app-menu-context";
import { useMarketingMenuOptional } from "@/components/marketing-menu-context";
import {
  buildRouteVisualizerProfile,
  type RouteVisualizerProfile,
} from "@/lib/visualizer/route-profile";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

function subscribeTabHidden(onStoreChange: () => void) {
  document.addEventListener("visibilitychange", onStoreChange);
  return () => document.removeEventListener("visibilitychange", onStoreChange);
}

function getTabHiddenSnapshot() {
  return document.hidden;
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const VisualizerRouteContext = createContext<RouteVisualizerProfile | null>(null);

export function VisualizerRouteProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const marketingMenu = useMarketingMenuOptional();
  const appMenu = useAppMenuOptional();

  const tabHidden = useSyncExternalStore(
    subscribeTabHidden,
    getTabHiddenSnapshot,
    () => false,
  );

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  const profile = useMemo(() => {
    const marketingOpen = Boolean(marketingMenu?.open);
    const appOpen = Boolean(appMenu?.open);
    return buildRouteVisualizerProfile(pathname, {
      menuOverlayOpen: marketingOpen || appOpen,
      tabHidden,
      reducedMotion,
    });
  }, [pathname, marketingMenu?.open, appMenu?.open, tabHidden, reducedMotion]);

  return (
    <VisualizerRouteContext.Provider value={profile}>
      {children}
    </VisualizerRouteContext.Provider>
  );
}

export function useVisualizerRouteProfile() {
  const ctx = useContext(VisualizerRouteContext);
  if (!ctx) {
    throw new Error("useVisualizerRouteProfile must be used within VisualizerRouteProvider");
  }
  return ctx;
}