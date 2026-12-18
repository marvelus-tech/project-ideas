import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";

export const metadata: Metadata = {
  title: "Syncdify — Match on music from the last 24 hours",
  description:
    "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms.",
  openGraph: {
    title: "Syncdify — Match on music from the last 24 hours",
    description:
      "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms.",
    url: "https://syncdify.net/",
    siteName: "Syncdify",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Syncdify — Match on music from the last 24 hours",
    description:
      "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms.",
  },
  alternates: {
    canonical: "https://syncdify.net/",
  },
};

export default function Page() {
  return <LandingPage />;
}