import type { Metadata, Viewport } from "next";
import { DM_Sans, Familjen_Grotesk } from "next/font/google";
import { FeedbackRoot } from "@/components/feedback/feedback-root";
import { Toaster } from "@/components/ui/sonner";
import { VisualizerRootShell } from "@/components/visualizer/visualizer-root-shell";
import { SITE_META_DESCRIPTION, SITE_META_TITLE } from "@/lib/site-copy";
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
    default: SITE_META_TITLE,
    template: "%s | Syncdify",
  },
  description: SITE_META_DESCRIPTION,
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