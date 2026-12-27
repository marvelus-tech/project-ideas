import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { MiniWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { exampleConnections } from "@/lib/example-fixtures";
import { DEMO_CONNECTION_ID } from "@/lib/demo-example-data";
import { accentWashForArt } from "@/lib/album-art-accent";

export function ExampleChatPreview() {
  const thread = exampleConnections[0]!;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sync-meta">Example thread</p>
        <ExampleBadge className="shrink-0 whitespace-nowrap" />
      </div>
      <Link
        href={`/chat/${DEMO_CONNECTION_ID}`}
        className="group block rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
      >
        <SyncSurface
          accentWash={accentWashForArt(thread.art)}
          className="p-4 transition-transform duration-150 group-hover:scale-[1.01]"
        >
          <div className="flex items-center gap-3">
            <Image
              src={thread.art}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-md shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)]"
            />
            <div className="min-w-0 flex-1">
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                {thread.peerName}
              </p>
              <p className="text-sm text-[var(--text-muted)]">{thread.peerCity}</p>
              <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                {thread.lastMessage}
              </p>
            </div>
            <ChevronRight
              className="size-5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--sync-signal)]"
              aria-hidden
            />
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[color-mix(in_oklch,black_40%,transparent)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--hairline)]">
            <Image
              src={thread.art}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{thread.trackName}</p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {thread.trackArtist}
              </p>
            </div>
            <MiniWaveform className="h-3.5 w-10 shrink-0" />
          </div>
        </SyncSurface>
      </Link>
    </div>
  );
}