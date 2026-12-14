import type { Metadata, Viewport } from "next";
import { DM_Sans, Syne } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const syne = Syne({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Soundmate",
    template: "%s · Soundmate",
  },
  description:
    "Find people listening to the same song on Spotify right now. Mutual opt-in, no feed, no dating.",
  applicationName: "Soundmate",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Soundmate",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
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