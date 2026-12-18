import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { readSession } from "@/lib/session";
import { resolvePremiumAccess, stripeCheckoutConfigured } from "@/lib/premium";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const session = await readSession();
  const { premium, source } = await resolvePremiumAccess(
    auth.supabase,
    auth.profile,
    session?.accountEmail,
  );

  return NextResponse.json({
    premium,
    source,
    accountEmail: auth.profile.account_email ?? session?.accountEmail ?? null,
    checkoutAvailable: stripeCheckoutConfigured(),
  });
}