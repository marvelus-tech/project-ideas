import { AppSessionProvider } from "@/components/app-session-provider";
import { BottomNavPortal } from "@/components/bottom-nav-portal";
import { VisualizerTrackSync } from "@/components/visualizer/visualizer-track-sync";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppSessionProvider>
      <VisualizerTrackSync>
        {children}
        <BottomNavPortal />
      </VisualizerTrackSync>
    </AppSessionProvider>
  );
}