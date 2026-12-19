export type SocialNetworkKey = "x" | "instagram" | "github" | "youtube" | "tiktok";

export type SocialLink = {
  key: SocialNetworkKey;
  label: string;
  href: string;
};

const trimUrl = (value: string | undefined) => (value ?? "").trim();

/** Public social URLs; omit entries with empty env (rail hidden when all unset). */
export function getSocialLinks(): SocialLink[] {
  const candidates: SocialLink[] = [
    { key: "x", label: "X", href: trimUrl(process.env.NEXT_PUBLIC_SOCIAL_X) },
    {
      key: "instagram",
      label: "Instagram",
      href: trimUrl(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM),
    },
    { key: "github", label: "GitHub", href: trimUrl(process.env.NEXT_PUBLIC_SOCIAL_GITHUB) },
    {
      key: "youtube",
      label: "YouTube",
      href: trimUrl(process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE),
    },
    { key: "tiktok", label: "TikTok", href: trimUrl(process.env.NEXT_PUBLIC_SOCIAL_TIKTOK) },
  ];

  return candidates.filter((item) => item.href.length > 0);
}

export const PUBLIC_FAQ_URL = "https://syncdify.net/#faq-heading";