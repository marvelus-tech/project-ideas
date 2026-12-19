"use client";

import { MarketingMenuProvider } from "@/components/marketing-menu-context";
import { VisualizerBackdrop } from "@/components/visualizer/visualizer-backdrop";
import { VisualizerRouteProvider } from "@/components/visualizer/visualizer-route-context";
import { VisualizerTrackProvider } from "@/components/visualizer/visualizer-track-context";

export function VisualizerRootShell({ children }: { children: React.ReactNode }) {
  return (
    <VisualizerTrackProvider>
      <MarketingMenuProvider>
        <VisualizerRouteProvider>
          <div className="mesh-atmosphere sync-noise relative min-h-dvh">
            <VisualizerBackdrop />
            <div className="relative z-10">{children}</div>
          </div>
        </VisualizerRouteProvider>
      </MarketingMenuProvider>
    </VisualizerTrackProvider>
  );
}