import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { stripeCheckoutConfigured } from "@/lib/premium";
import { createPremiumCheckoutSession } from "@/lib/stripe-billing";

export async function POST() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!stripeCheckoutConfigured()) {
    return NextResponse.json(
      {
        error:
          "Subscriptions are not live yet. Add your email in Settings for tester access, or check back soon.",
      },
      { status: 503 },
    );
  }

  try {
    const url = await createPremiumCheckoutSession(
      auth.profile.id,
      auth.profile.account_email ?? null,
    );
    return NextResponse.json({ url });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}