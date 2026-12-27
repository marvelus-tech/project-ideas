"use client";

import Link from "next/link";
import { usePreviewDemo } from "@/hooks/use-preview-demo";

export function PreviewDemoClient() {
  const { active, ready, activate, deactivate } = usePreviewDemo();

  if (!ready) {
    return <p className="text-sm text-[var(--text-muted)]">Checking preview…</p>;
  }

  if (!active) {
    return (
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          className="sync-cta-filled sync-cta-filled--signal h-11 px-6"
          onClick={() => void activate()}
        >
          Enable demo mode
        </button>
        <p className="text-sm text-[var(--text-muted)]">
          Sets a short-lived cookie on this preview URL only.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      <p className="text-sm font-medium text-[var(--sync-signal)]">Demo mode is on.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/home" className="sync-cta-filled sync-cta-filled--signal h-11 px-5">
          Open Now playing
        </Link>
        <Link href="/matches" className="sync-cta-ghost h-11 px-5">
          Matches
        </Link>
        <button
          type="button"
          className="sync-cta-ghost h-11 px-5"
          onClick={() => void deactivate()}
        >
          Turn off demo
        </button>
      </div>
    </div>
  );
}