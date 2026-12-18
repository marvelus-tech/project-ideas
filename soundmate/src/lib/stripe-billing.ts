import Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveAppOriginFromEnv } from "@/lib/app-origin";

function stripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key, { apiVersion: "2025-02-24.acacia" });
}

function priceId(): string {
  const id =
    process.env.STRIPE_PREMIUM_PRICE_ID ?? process.env.STRIPE_PRICE_ID ?? "";
  if (!id) throw new Error("STRIPE_PREMIUM_PRICE_ID is not configured");
  return id;
}

export async function createPremiumCheckoutSession(
  profileId: string,
  accountEmail: string | null,
): Promise<string> {
  const stripe = stripeClient();
  const origin = resolveAppOriginFromEnv();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId(), quantity: 1 }],
    success_url: `${origin}/settings?premium=success`,
    cancel_url: `${origin}/settings?premium=canceled`,
    client_reference_id: profileId,
    metadata: { profile_id: profileId },
    customer_email: accountEmail ?? undefined,
  });

  if (!session.url) throw new Error("Stripe checkout URL missing");
  return session.url;
}

async function syncSubscription(
  supabase: SupabaseClient,
  profileId: string,
  subscription: Stripe.Subscription,
): Promise<void> {
  const status = subscription.status;
  const active = status === "active" || status === "trialing";
  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end * 1000).toISOString()
    : null;

  await supabase.from("subscriptions").upsert(
    {
      profile_id: profileId,
      stripe_customer_id:
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer?.id ?? null,
      stripe_subscription_id: subscription.id,
      status: active ? status : status === "past_due" ? "past_due" : "canceled",
      current_period_end: periodEnd,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "profile_id" },
  );

  await supabase
    .from("profiles")
    .update({ is_premium: active, updated_at: new Date().toISOString() })
    .eq("id", profileId);
}

export async function handleStripeWebhook(
  supabase: SupabaseClient,
  payload: string,
  signature: string,
): Promise<void> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not configured");

  const stripe = stripeClient();
  const event = stripe.webhooks.constructEvent(payload, signature, secret);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const profileId =
      session.metadata?.profile_id ?? session.client_reference_id;
    if (!profileId || !session.subscription) return;
    const subscription = await stripe.subscriptions.retrieve(
      session.subscription as string,
    );
    await syncSubscription(supabase, profileId, subscription);
    return;
  }

  if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const profileId = subscription.metadata?.profile_id;
    if (profileId) {
      await syncSubscription(supabase, profileId, subscription);
      return;
    }
    const { data: row } = await supabase
      .from("subscriptions")
      .select("profile_id")
      .eq("stripe_subscription_id", subscription.id)
      .maybeSingle();
    if (row?.profile_id) {
      await syncSubscription(supabase, row.profile_id as string, subscription);
    }
  }
}