"use client";

import { MarketingMenuProvider } from "@/components/marketing-menu-context";
import { VisualizerBackdrop } from "@/components/visualizer/visualizer-backdrop";
import { VisualizerTrackProvider } from "@/components/visualizer/visualizer-track-context";

export function VisualizerRootShell({ children }: { children: React.ReactNode }) {
  return (
    <VisualizerTrackProvider>
      <MarketingMenuProvider>
        <div className="mesh-atmosphere sync-noise relative min-h-dvh">
          <VisualizerBackdrop />
          <div className="relative z-10">{children}</div>
        </div>
      </MarketingMenuProvider>
    </VisualizerTrackProvider>
  );
}