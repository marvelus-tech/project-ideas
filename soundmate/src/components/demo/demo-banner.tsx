"use client";

import Link from "next/link";
import { usePreviewDemo } from "@/hooks/use-preview-demo";

export function DemoBanner() {
  const { active, available, deactivate } = usePreviewDemo();
  if (!available || !active) return null;

  return (
    <div
      role="status"
      className="mb-4 rounded-[14px] border border-[color-mix(in_srgb,var(--sync-signal)_25%,transparent)] bg-[color-mix(in_srgb,var(--sync-signal)_8%,transparent)] px-4 py-3 text-sm text-[var(--text-secondary)]"
    >
      <span className="font-medium text-[var(--sync-signal)]">Preview demo.</span>{" "}
      Example people and tracks only — not mixed with real accounts.{" "}
      <button
        type="button"
        onClick={() => void deactivate()}
        className="text-[var(--cream)] underline underline-offset-2"
      >
        Exit demo
      </button>{" "}
      ·{" "}
      <Link href="/preview" className="text-[var(--cream)] underline underline-offset-2">
        Preview hub
      </Link>
    </div>
  );
}