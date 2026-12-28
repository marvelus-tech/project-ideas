import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";
import {
  SITE_META_DESCRIPTION,
  SITE_META_TITLE,
  SITE_OG_ALT,
  SITE_URL,
} from "@/lib/site-copy";

const OG_IMAGE = `${SITE_URL}/og.svg`;

export const metadata: Metadata = {
  title: SITE_META_TITLE,
  description: SITE_META_DESCRIPTION,
  openGraph: {
    title: SITE_META_TITLE,
    description: SITE_META_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: "Syncdify",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_OG_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META_TITLE,
    description: SITE_META_DESCRIPTION,
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Syncdify",
  url: SITE_URL,
  description: SITE_META_DESCRIPTION,
  applicationCategory: "SocialNetworkingApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}