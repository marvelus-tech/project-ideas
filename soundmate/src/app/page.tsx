import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";

export const metadata: Metadata = {
  title: "Samesies — Match on music from the last 24 hours",
  description:
    "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms. By Fam.FM.",
  openGraph: {
    title: "Samesies — Match on music from the last 24 hours",
    description:
      "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms. By Fam.FM.",
    url: "https://samesies.wtf/",
    siteName: "Samesies",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Samesies — Match on music from the last 24 hours",
    description:
      "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms. By Fam.FM.",
  },
  alternates: {
    canonical: "https://samesies.wtf/",
  },
};

export default function Page() {
  return <LandingPage />;
}