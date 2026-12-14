import type { Metadata, Viewport } from "next";
import { DM_Sans, Syne } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const syne = Syne({
  variable: "--font-heading",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Samesies — Match on music from the last 24 hours",
    template: "%s · Samesies",
  },
  description:
    "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms. By Fam.FM.",
  applicationName: "Samesies",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Fam.FM",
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
      <body className={`${syne.variable} ${dmSans.variable} font-sans antialiased`}>
        <div className="ambient-grid min-h-dvh">{children}</div>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}