import type { Metadata, Viewport } from "next";
import { DM_Sans, Familjen_Grotesk } from "next/font/google";
import { FeedbackRoot } from "@/components/feedback/feedback-root";
import { Toaster } from "@/components/ui/sonner";
import { VisualizerRootShell } from "@/components/visualizer/visualizer-root-shell";
import "./globals.css";

const familjenGrotesk = Familjen_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Syncdify | Match on music from the last 24 hours",
    template: "%s | Syncdify",
  },
  description:
    "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms.",
  applicationName: "Syncdify",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Syncdify",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${familjenGrotesk.variable} ${dmSans.variable} font-sans antialiased`}
      >
        <FeedbackRoot>
          <VisualizerRootShell>{children}</VisualizerRootShell>
        </FeedbackRoot>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}