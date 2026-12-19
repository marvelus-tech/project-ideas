import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";

const META_TITLE = "Syncdify | Match on music from the last 24 hours";
const META_DESCRIPTION =
  "Connect Spotify and find people worldwide who shared your listening mood in the last 24 hours. Async matches, no live rooms.";
const OG_IMAGE = "https://syncdify.net/og.svg";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    url: "https://syncdify.net/",
    siteName: "Syncdify",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Syncdify: match on music from the last 24 hours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: META_TITLE,
    description: META_DESCRIPTION,
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "https://syncdify.net/",
  },
};

export default function Page() {
  return <LandingPage />;
}