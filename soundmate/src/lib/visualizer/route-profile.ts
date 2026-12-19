import type { PresetPool } from "@/lib/visualizer/presets";

export type VisualizerRouteKey =
  | "landing"
  | "marketing"
  | "home"
  | "matches"
  | "chat"
  | "chat-thread"
  | "settings"
  | "default";

export type RouteVisualizerProfile = {
  key: VisualizerRouteKey;
  canvasOpacity: number;
  ambientPool: PresetPool;
  /** Pause Butterchurn frame loop (menu overlays, tab hidden). */
  pauseAnimation: boolean;
};

export function resolveVisualizerRouteKey(pathname: string): VisualizerRouteKey {
  if (pathname === "/") return "landing";
  if (pathname === "/privacy") return "marketing";
  if (pathname.startsWith("/home")) return "home";
  if (pathname.startsWith("/matches")) return "matches";
  if (/^\/chat\/[^/]+$/.test(pathname)) return "chat-thread";
  if (pathname.startsWith("/chat")) return "chat";
  if (pathname.startsWith("/settings")) return "settings";
  return "default";
}

const BASE_OPACITY: Record<VisualizerRouteKey, number> = {
  landing: 0.18,
  marketing: 0.16,
  home: 0.24,
  matches: 0.24,
  chat: 0.2,
  "chat-thread": 0.14,
  settings: 0.12,
  default: 0.22,
};

const AMBIENT_POOL: Record<VisualizerRouteKey, PresetPool> = {
  landing: "calm",
  marketing: "calm",
  home: "energy",
  matches: "energy",
  chat: "calm",
  "chat-thread": "calm",
  settings: "calm",
  default: "calm",
};

export function buildRouteVisualizerProfile(
  pathname: string,
  opts: {
    menuOverlayOpen: boolean;
    tabHidden: boolean;
    reducedMotion: boolean;
  },
): RouteVisualizerProfile {
  const key = resolveVisualizerRouteKey(pathname);
  const pauseAnimation =
    opts.reducedMotion || opts.tabHidden || opts.menuOverlayOpen;

  let canvasOpacity = BASE_OPACITY[key];
  if (opts.menuOverlayOpen) {
    canvasOpacity = 0.06;
  } else if (opts.tabHidden) {
    canvasOpacity = Math.min(canvasOpacity, 0.08);
  }

  return {
    key,
    canvasOpacity,
    ambientPool: AMBIENT_POOL[key],
    pauseAnimation,
  };
}