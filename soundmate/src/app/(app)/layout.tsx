import { AppSessionProvider } from "@/components/app-session-provider";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppSessionProvider>{children}</AppSessionProvider>;
}