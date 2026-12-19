import type { SupabaseClient } from "@supabase/supabase-js";

export type PremiumProfileFields = {
  id: string;
  spotify_user_id: string;
  is_premium?: boolean | null;
  account_email?: string | null;
};

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(["active", "trialing"]);

function parseAllowlist(): string[] {
  return (
    process.env.PREMIUM_ALLOWLIST?.split(",").map((s) => s.trim().toLowerCase()) ??
    []
  ).filter(Boolean);
}

/** Emails, profile UUID, or Spotify user id — case-insensitive for emails. */
export function isOnPremiumAllowlist(
  profile: PremiumProfileFields,
  sessionEmail?: string | null,
): boolean {
  const list = parseAllowlist();
  if (list.length === 0) return false;
  const candidates = [
    profile.id.toLowerCase(),
    profile.spotify_user_id.toLowerCase(),
    profile.account_email?.trim().toLowerCase(),
    sessionEmail?.trim().toLowerCase(),
  ].filter(Boolean) as string[];
  return candidates.some((c) => list.includes(c));
}

export async function hasActiveSubscription(
  supabase: SupabaseClient,
  profileId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("profile_id", profileId)
    .maybeSingle();
  return ACTIVE_SUBSCRIPTION_STATUSES.has(data?.status ?? "");
}

export async function resolvePremiumAccess(
  supabase: SupabaseClient,
  profile: PremiumProfileFields,
  sessionEmail?: string | null,
): Promise<{ premium: boolean; source: "flag" | "allowlist" | "subscription" | "none" }> {
  if (profile.is_premium) {
    return { premium: true, source: "flag" };
  }
  if (isOnPremiumAllowlist(profile, sessionEmail)) {
    return { premium: true, source: "allowlist" };
  }
  if (await hasActiveSubscription(supabase, profile.id)) {
    return { premium: true, source: "subscription" };
  }
  return { premium: false, source: "none" };
}

export function stripeCheckoutConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return false;
  return Boolean(process.env.STRIPE_PREMIUM_PRICE_ID || process.env.STRIPE_PRICE_ID);
}