"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileAvatarUpload } from "@/components/profile-avatar-upload";

export default function SettingsPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState("");
  const [hasSpotify, setHasSpotify] = useState(false);
  const [premium, setPremium] = useState(false);
  const [checkoutAvailable, setCheckoutAvailable] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) {
          setDisplayName(data.profile.displayName ?? "");
          setAvatarUrl(data.profile.avatarUrl ?? null);
          setHasSpotify(data.profile.hasSpotify);
          setAccountEmail(data.profile.accountEmail ?? "");
          setPremium(Boolean(data.profile.premium));
          setCheckoutAvailable(Boolean(data.profile.checkoutAvailable));
        }
      });
  }, []);

  async function saveProfile() {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, accountEmail }),
    });
    if (res.ok) {
      toast.success("Profile saved");
      const status = await fetch("/api/premium/status").then((r) =>
        r.ok ? r.json() : null,
      );
      if (status) setPremium(Boolean(status.premium));
    }
  }

  async function startCheckout() {
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) window.location.href = data.url as string;
    else if (typeof data.error === "string") toast.error(data.error);
  }

  async function disconnect() {
  if (!confirm("Disconnect Spotify and delete listening data?")) return;
    const res = await fetch("/api/auth/disconnect", { method: "POST" });
    if (res.ok) {
      toast.success("Disconnected");
      router.push("/");
    }
  }

  return (
    <AppShellWithNav title="Settings">
      <div className="space-y-6">
        <Card className="glass-panel border-white/10 bg-transparent">
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProfileAvatarUpload
              displayName={displayName}
              avatarUrl={avatarUrl}
              onUploaded={setAvatarUrl}
            />
            <ProfileField label="Display name" value={displayName} onChange={setDisplayName} />
            <ProfileField
              label="Account email (tester / billing)"
              value={accountEmail}
              onChange={setAccountEmail}
              hint="Used for Premium tester allowlist. Must match the email on PREMIUM_ALLOWLIST in Vercel."
            />
            <Button className="w-full rounded-full" onClick={() => void saveProfile()}>
              Save
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/10 bg-transparent">
          <CardHeader>
            <CardTitle className="text-base">Premium</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {premium
                ? "You have Premium access (video + Spotify Jam handoff)."
                : "Free plan. Upgrade or use an allowlisted tester email to start video."}
            </p>
            {!premium && checkoutAvailable ? (
              <Button
                className="w-full rounded-full bg-[var(--brand)] text-black hover:bg-[var(--brand)]/90"
                onClick={() => void startCheckout()}
              >
                Upgrade via Stripe
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/10 bg-transparent">
          <CardHeader>
            <CardTitle className="text-base">Spotify</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {hasSpotify
                ? "Connected. Tokens refresh on the server when you poll playback."
                : "Not connected."}
            </p>
            {hasSpotify ? (
              <Button
                variant="destructive"
                className="w-full rounded-full"
                onClick={disconnect}
              >
                Disconnect Spotify
              </Button>
            ) : (
              <a
                href="/api/auth/spotify"
                className={cn(
                  buttonVariants(),
                  "inline-flex h-9 w-full items-center justify-center rounded-full",
                )}
              >
                Connect Spotify
              </a>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShellWithNav>
  );
}

function ProfileField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white/5"
      />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}