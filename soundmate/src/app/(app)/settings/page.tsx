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
import { Switch } from "@/components/ui/switch";
import { countryFlagEmoji, listCountryOptions } from "@/lib/countries";

export default function SettingsPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [hasSpotify, setHasSpotify] = useState(false);
  const [countryAutomatic, setCountryAutomatic] = useState(true);
  const [countryCode, setCountryCode] = useState("");
  const [showCountryOnMatches, setShowCountryOnMatches] = useState(true);
  const [countryOptions] = useState(() => listCountryOptions());

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) {
          setDisplayName(data.profile.displayName ?? "");
          setAvatarUrl(data.profile.avatarUrl ?? null);
          setHasSpotify(data.profile.hasSpotify);
          setCountryAutomatic(data.profile.countryAutomatic !== false);
          setCountryCode(data.profile.countryCode ?? "");
          setShowCountryOnMatches(data.profile.showCountryOnMatches !== false);
        }
      });
  }, []);

  async function saveProfile() {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        showCountryOnMatches,
        ...(countryAutomatic
          ? { countryAutomatic: true }
          : { countryCode: countryCode || null }),
      }),
    });
    if (res.ok) toast.success("Profile saved");
    else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not save profile");
    }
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
            <Button className="w-full rounded-full" onClick={saveProfile}>
              Save
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/10 bg-transparent">
          <CardHeader>
            <CardTitle className="text-base">Listening region</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Shown on matches when you allow it. We use your Settings choice,
              then Spotify account country, then approximate location from your
              connection. Matching is never filtered by country.
            </p>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="show-country" className="text-sm font-normal">
                Show country on matches
              </Label>
              <Switch
                id="show-country"
                checked={showCountryOnMatches}
                onCheckedChange={setShowCountryOnMatches}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country-mode">Country</Label>
              <select
                id="country-mode"
                value={countryAutomatic ? "" : countryCode}
                onChange={(e) => {
                  const value = e.target.value;
                  if (!value) {
                    setCountryAutomatic(true);
                    return;
                  }
                  setCountryAutomatic(false);
                  setCountryCode(value);
                }}
                className="h-9 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm"
              >
                <option value="">Use automatic</option>
                {countryOptions.map((c) => (
                  <option key={c.code} value={c.code}>
                    {countryFlagEmoji(c.code)} {c.name}
                  </option>
                ))}
              </select>
            </div>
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white/5"
      />
    </div>
  );
}