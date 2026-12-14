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
  const [hasSpotify, setHasSpotify] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) {
          setDisplayName(data.profile.displayName ?? "");
          setAvatarUrl(data.profile.avatarUrl ?? null);
          setHasSpotify(data.profile.hasSpotify);
        }
      });
  }, []);

  async function saveProfile() {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName }),
    });
    if (res.ok) toast.success("Profile saved");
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