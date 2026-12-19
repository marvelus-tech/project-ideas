import { AppMenuProvider } from "@/components/app-menu-context";
import { AppMenuOverlay } from "@/components/app-menu-overlay";
import { AppSessionProvider } from "@/components/app-session-provider";
import { BottomNavPortal } from "@/components/bottom-nav-portal";
import { VisualizerTrackSync } from "@/components/visualizer/visualizer-track-sync";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppMenuProvider>
      <AppSessionProvider>
        <VisualizerTrackSync>
          <AppMenuOverlay />
          {children}
          <BottomNavPortal />
        </VisualizerTrackSync>
      </AppSessionProvider>
    </AppMenuProvider>
  );
}