"use client";

import Link from "next/link";
import { usePreviewDemo } from "@/hooks/use-preview-demo";

export function DemoBanner() {
  const { active, available, deactivate } = usePreviewDemo();
  if (!available || !active) return null;

  return (
    <div
      role="status"
      className="relative z-10 mb-3 rounded-[12px] border border-[color-mix(in_srgb,var(--sync-signal)_22%,transparent)] bg-[color-mix(in_srgb,var(--sync-signal)_7%,transparent)] px-3 py-2 text-xs leading-snug text-[var(--text-secondary)] sm:mb-4 sm:rounded-[14px] sm:px-4 sm:py-2.5 sm:text-sm"
    >
      <span className="font-semibold text-[var(--sync-signal)]">Preview demo</span>
      <span className="hidden sm:inline">
        {" "}
        — example people and tracks only, never mixed with real accounts.
      </span>
      <span className="sm:hidden"> · example data only</span>{" "}
      <button
        type="button"
        onClick={() => void deactivate()}
        className="text-[var(--cream)] underline underline-offset-2"
      >
        Exit
      </button>{" "}
      ·{" "}
      <Link href="/preview" className="text-[var(--cream)] underline underline-offset-2">
        Hub
      </Link>
    </div>
  );
}