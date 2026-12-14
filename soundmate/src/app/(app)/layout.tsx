import { AppSessionProvider } from "@/components/app-session-provider";
import { BottomNavPortal } from "@/components/bottom-nav-portal";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppSessionProvider>
      {children}
      <BottomNavPortal />
    </AppSessionProvider>
  );
}