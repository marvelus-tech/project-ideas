import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/matching";
import { handleStripeWebhook } from "@/lib/stripe-billing";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const payload = await request.text();

  try {
    const supabase = requireAdmin();
    await handleStripeWebhook(supabase, payload, signature);
    return NextResponse.json({ received: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Webhook error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}