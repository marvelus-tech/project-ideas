import { AppMenuProvider } from "@/components/app-menu-context";
import { AppMenuOverlay } from "@/components/app-menu-overlay";
import { AppSessionProvider } from "@/components/app-session-provider";
import { BottomNavPortal } from "@/components/bottom-nav-portal";
import { ListeningShareConsentStep } from "@/components/onboarding/listening-share-consent-step";
import { WebMcpRegisterTools } from "@/components/webmcp/register-tools";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppMenuProvider>
      <AppSessionProvider>
        <ListeningShareConsentStep />
        <WebMcpRegisterTools />
        <AppMenuOverlay />
        {children}
        <BottomNavPortal />
      </AppSessionProvider>
    </AppMenuProvider>
  );
}