"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Video } from "lucide-react";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { EXAMPLE_TRACK_ART } from "@/lib/example-fixtures";
import { DEMO_CONNECTION_ID } from "@/lib/demo-example-data";
import { accentWashForArt } from "@/lib/album-art-accent";

export function DemoVideoShell() {
  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col bg-[var(--surface-void)]">
      <header className="flex shrink-0 items-center gap-2 border-b border-[var(--hairline)] px-3 py-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <Link
          href={`/chat/${DEMO_CONNECTION_ID}`}
          className="flex items-center gap-0.5 text-sm font-medium text-[var(--sync-signal)]"
        >
          <ChevronLeft className="size-5" aria-hidden />
          Chat
        </Link>
        <span className="truncate text-sm font-semibold">Example video with Aiko</span>
      </header>
      <SyncSurface
        accentWash={accentWashForArt(EXAMPLE_TRACK_ART.midnight)}
        className="m-4 flex flex-1 flex-col overflow-hidden"
      >
        <p className="px-5 pt-4 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
          Example preview
        </p>
        <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-5 pb-6">
          <div className="flex size-24 items-center justify-center rounded-full bg-[color-mix(in_oklch,black_50%,transparent)] shadow-[inset_0_0_0_1px_var(--hairline)]">
            <Video className="size-10 text-[var(--sync-signal)]" strokeWidth={1.5} aria-hidden />
          </div>
          <p className="max-w-sm text-center text-sm text-[var(--text-secondary)]">
            Premium video listening is shown here in the real app. This preview uses example
            layout only — no camera or Daily room on demo.
          </p>
          <div className="flex w-full max-w-xs items-center gap-3 rounded-[14px] bg-[color-mix(in_oklch,black_45%,transparent)] p-3 shadow-[inset_0_0_0_1px_var(--hairline)]">
            <Image
              src={EXAMPLE_TRACK_ART.midnight}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-md"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Midnight Drive</p>
              <p className="truncate text-xs text-[var(--text-muted)]">Static Bloom</p>
            </div>
          </div>
        </div>
      </SyncSurface>
    </div>
  );
}