import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-copy";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/privacy", "/terms", "/llms.txt"],
      disallow: ["/home", "/matches", "/chat", "/settings", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}