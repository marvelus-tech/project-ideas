"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileAvatarUpload } from "@/components/profile-avatar-upload";
import { Switch } from "@/components/ui/switch";
import { OwnListeningPreview } from "@/components/settings/own-listening-preview";
import { countryFlagEmoji, listCountryOptions } from "@/lib/countries";
import { usePreviewDemo } from "@/hooks/use-preview-demo";

export default function SettingsPage() {
  const router = useRouter();
  const { active: demoActive, ready: demoReady } = usePreviewDemo();
  const demoMode = demoReady && demoActive;
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState("");
  const [hasSpotify, setHasSpotify] = useState(false);
  const [premium, setPremium] = useState(false);
  const [checkoutAvailable, setCheckoutAvailable] = useState(false);
  const [countryAutomatic, setCountryAutomatic] = useState(true);
  const [countryCode, setCountryCode] = useState("");
  const [showCountryOnMatches, setShowCountryOnMatches] = useState(true);
  const [share24hFeed, setShare24hFeed] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [countryOptions] = useState(() => listCountryOptions());

  useEffect(() => {
    if (!demoReady) return;
    if (demoActive) {
      setDisplayName("Preview listener");
      setHasSpotify(true);
      setShare24hFeed(true);
      setShowCountryOnMatches(true);
      setCountryAutomatic(true);
      setCountryCode("AU");
      return;
    }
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
          setCountryAutomatic(data.profile.countryAutomatic !== false);
          setCountryCode(data.profile.countryCode ?? "");
          setShowCountryOnMatches(data.profile.showCountryOnMatches !== false);
        }
      });
    fetch("/api/profile/listening-sharing")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setShare24hFeed(Boolean(data.share24hFeed));
      });
  }, [demoActive, demoReady]);

  async function setSharing(enabled: boolean) {
    if (demoMode) {
      toast.message("Preview demo", {
        description: "Sharing settings are disabled in the example preview.",
      });
      return;
    }
    setShare24hFeed(enabled);
    const res = await fetch("/api/profile/listening-sharing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ share: enabled }),
    });
    if (!res.ok) {
      setShare24hFeed(!enabled);
      toast.error("Could not update sharing");
    } else {
      toast.success(enabled ? "Sharing turned on" : "Sharing turned off");
    }
  }

  async function saveProfile() {
    if (demoMode) {
      toast.message("Preview demo", {
        description: "Profile changes are not saved in the example preview.",
      });
      return;
    }
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        accountEmail,
        showCountryOnMatches,
        ...(countryAutomatic
          ? { countryAutomatic: true }
          : { countryCode: countryCode || null }),
      }),
    });
    if (res.ok) {
      toast.success("Profile saved");
      const status = await fetch("/api/premium/status").then((r) =>
        r.ok ? r.json() : null,
      );
      if (status) setPremium(Boolean(status.premium));
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not save profile");
    }
  }

  async function startCheckout() {
    if (demoMode) return;
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) window.location.href = data.url as string;
    else if (typeof data.error === "string") toast.error(data.error);
  }

  const [deleteConfirm, setDeleteConfirm] = useState("");

  async function disconnect() {
    if (demoMode) {
      toast.message("Preview demo", {
        description: "Disconnect is disabled in the example preview.",
      });
      return;
    }
    if (!confirm("Disconnect Spotify and delete listening data?")) return;
    const res = await fetch("/api/auth/disconnect", { method: "POST" });
    if (res.ok) {
      toast.success("Disconnected");
      router.push("/");
    }
  }

  async function deleteAccount() {
    if (demoMode) {
      toast.message("Preview demo", {
        description: "Account deletion is disabled in the example preview.",
      });
      return;
    }
    if (deleteConfirm !== "DELETE") {
      toast.error('Type DELETE in the box to confirm.');
      return;
    }
    if (
      !confirm(
        "Permanently delete your Syncdify account, chat history, and listening data?",
      )
    ) {
      return;
    }
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: "DELETE" }),
    });
    if (res.ok) {
      toast.success("Account deleted");
      router.push("/");
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Could not delete account");
    }
  }

  return (
    <AppShellWithNav title="Settings" description="Profile, listening privacy, and Spotify connection.">
      <div className="space-y-8">
        <SettingsSection label="Profile" index="01">
          <ProfileAvatarUpload
            displayName={displayName}
            avatarUrl={avatarUrl}
            onUploaded={setAvatarUrl}
          />
          <ProfileField label="Display name" value={displayName} onChange={setDisplayName} />
          <ProfileField
            label="Email (optional)"
            value={accountEmail}
            onChange={setAccountEmail}
            hint="For Premium receipts and tester access when billing is enabled."
            disabled={demoMode}
          />
          <button
            type="button"
            className="sync-cta-filled mt-2 w-full disabled:opacity-50"
            onClick={() => void saveProfile()}
            disabled={demoMode}
          >
            {demoMode ? "Save (preview)" : "Save"}
          </button>
        </SettingsSection>

        {premium || checkoutAvailable ? (
          <SettingsSection label="Premium" index="02">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {premium
                ? "You have Premium access (video + Spotify Jam handoff)."
                : "Free plan. Upgrade or use an allowlisted tester email to start video."}
            </p>
            {!premium && checkoutAvailable ? (
              <Button
                className="mt-2 h-12 w-full rounded-lg bg-[var(--sync-core)] text-[var(--sync-ink)] hover:bg-[var(--sync-core)]/90"
                onClick={() => void startCheckout()}
              >
                Upgrade via Stripe
              </Button>
            ) : null}
          </SettingsSection>
        ) : null}

        <SettingsSection label="Listening region" index="03">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Shown on matches when you allow it. We use your Settings choice, then Spotify account
            country, then approximate location from your connection. Matching is never filtered by
            country.
          </p>
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] py-3">
            <Label htmlFor="show-country" className="text-sync-label-ui font-normal">
              Show country on matches
            </Label>
            <Switch
              id="show-country"
              checked={showCountryOnMatches}
              onCheckedChange={setShowCountryOnMatches}
              className="data-checked:bg-[var(--sync-core)]"
            />
          </div>
          <div className="space-y-2 py-3">
            <Label htmlFor="country-mode" className="text-sync-label-ui">
              Country
            </Label>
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
              className="h-11 w-full rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--text-primary)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sync-core)]"
            >
              <option value="">Use automatic</option>
              {countryOptions.map((c) => (
                <option key={c.code} value={c.code}>
                  {countryFlagEmoji(c.code)} {c.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="sync-cta-ghost mt-2 w-full justify-center"
            onClick={() => void saveProfile()}
          >
            Save region
            <span aria-hidden>→</span>
          </button>
        </SettingsSection>

        <SettingsSection label="Connections and sharing" index="04">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            People you&apos;re mutually connected with can see the tracks you
            played on Spotify in the past 24 hours when you choose to share.
          </p>
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] py-3">
            <Label
              htmlFor="share-24h"
              className="max-w-[70%] text-sync-label-ui font-normal leading-snug"
            >
              Share my last 24 hours with my connections
            </Label>
            <Switch
              id="share-24h"
              checked={share24hFeed}
              onCheckedChange={(v) => void setSharing(v)}
              className="data-checked:bg-[var(--sync-core)]"
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Turn this off anytime. Only active mutual connections can open your
            feed, and only for plays Syncdify captured in the rolling 24-hour
            window.
          </p>
          <details
            className="mt-2 rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] p-3"
            open={previewOpen}
            onToggle={(e) =>
              setPreviewOpen((e.target as HTMLDetailsElement).open)
            }
          >
            <summary className="cursor-pointer text-sm font-medium text-[var(--text-primary)]">
              See what your connections see
            </summary>
            <OwnListeningPreview />
          </details>
        </SettingsSection>

        <SettingsSection label="Spotify" index="05">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {hasSpotify
              ? "Connected. Tokens refresh on the server when you poll playback."
              : "Not connected."}
          </p>
          {hasSpotify ? (
            <Button
              variant="destructive"
              className="mt-2 h-12 w-full rounded-lg"
              onClick={disconnect}
            >
              Disconnect Spotify
            </Button>
          ) : (
            <>
              <a href="/api/auth/spotify" className="sync-cta-filled mt-2 w-full">
                Connect Spotify
              </a>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                By connecting you agree to our{" "}
                <a href="/terms" className="text-[var(--brand)] hover:underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="/privacy" className="text-[var(--brand)] hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </>
          )}
        </SettingsSection>

        <SettingsSection label="Delete account" index="06">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Removes your profile, listening events, matches, and chats. This cannot be undone.
          </p>
          <div className="sync-form-row">
            <Label className="text-sync-label-ui">Type DELETE to confirm</Label>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              autoComplete="off"
              className="h-11 rounded-lg border-[var(--hairline)] bg-[var(--surface-raised)]"
            />
          </div>
          <Button
            variant="destructive"
            className="mt-2 h-12 w-full rounded-lg disabled:opacity-50"
            onClick={() => void deleteAccount()}
            disabled={demoMode}
          >
            {demoMode ? "Delete (preview)" : "Delete my account"}
          </Button>
        </SettingsSection>
      </div>
    </AppShellWithNav>
  );
}

function SettingsSection({
  label,
  index,
  children,
}: {
  label: string;
  index: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sync-settings-section space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sync-title">{label}</h2>
        <span className="text-sync-meta sr-only">{index}</span>
      </div>
      <div className="sync-panel space-y-4 rounded-lg p-4">{children}</div>
    </section>
  );
}

function ProfileField({
  label,
  value,
  onChange,
  hint,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="sync-form-row">
      <Label className="text-sync-label-ui">{label}</Label>
      <Input
        type="email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-11 rounded-lg border-[var(--hairline)] bg-[var(--surface-raised)]"
      />
      {hint ? <p className="text-xs leading-relaxed text-[var(--text-muted)]">{hint}</p> : null}
    </div>
  );
}