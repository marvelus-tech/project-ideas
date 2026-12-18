"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PremiumVideoUpsell({
  checkoutAvailable,
  connectionId,
}: {
  checkoutAvailable: boolean;
  connectionId: string;
}) {
  const [loading, setLoading] = useState(false);

  async function startCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url as string;
        return;
      }
      toast.error(
        typeof data.error === "string"
          ? data.error
          : "Checkout is not available yet",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-4 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
      <Link
        href={`/chat/${connectionId}`}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "mb-4 w-fit rounded-full text-[var(--brand)]",
        )}
      >
        Back to chat
      </Link>
      <div className="glass-panel flex flex-1 flex-col justify-center border border-white/10 p-6">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
          <Sparkles className="size-6" aria-hidden />
        </div>
        <h1 className="text-xl font-semibold">Premium video</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Face-to-face video with your listening match, plus the Spotify Jam
          handoff panel to listen together in the real Spotify app.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          <li>1:1 video room per connection</li>
          <li>Mute, camera, and leave controls</li>
          <li>Jam steps and track links in-call</li>
        </ul>
        {checkoutAvailable ? (
          <Button
            type="button"
            className="mt-6 h-11 w-full rounded-full bg-[var(--brand)] text-black hover:bg-[var(--brand)]/90"
            disabled={loading}
            onClick={() => void startCheckout()}
          >
            {loading ? "Opening checkout…" : "Upgrade to Premium"}
          </Button>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            Subscriptions are rolling out soon. For tester access, add your
            email in{" "}
            <Link href="/settings" className="text-[var(--brand)] underline">
              Settings
            </Link>{" "}
            and ask us to allowlist it.
          </p>
        )}
        <Link
          href="/settings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-3 h-11 w-full rounded-full border-white/15",
          )}
        >
          Tester email in Settings
        </Link>
      </div>
    </div>
  );
}