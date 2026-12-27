import Image from "next/image";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { MiniWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { exampleConnections, EXAMPLE_TRACK_ART } from "@/lib/example-fixtures";

export function ExampleChatPreview() {
  const thread = exampleConnections[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sync-meta">Example thread</p>
        <ExampleBadge />
      </div>
      <SyncSurface
        accentWash="radial-gradient(420px 240px at 12% 20%, rgba(150,70,210,0.22), transparent 70%)"
        className="p-4"
      >
        <div className="flex gap-4">
          <Image
            src={thread.art}
            alt=""
            width={72}
            height={72}
            className="size-[72px] shrink-0 rounded-md shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)]"
          />
          <div className="min-w-0 flex-1">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {thread.peerName}
            </p>
            <p className="text-sm text-[var(--text-muted)]">{thread.peerCity}</p>
            <p className="mt-2 truncate text-sm text-[var(--text-secondary)]">
              {thread.lastMessage}
            </p>
          </div>
        </div>
        <CardRow
          title={thread.trackName}
          artist={thread.trackArtist}
          art={EXAMPLE_TRACK_ART.midnight}
        />
      </SyncSurface>
    </div>
  );
}

function CardRow({
  title,
  artist,
  art,
}: {
  title: string;
  artist: string;
  art: string;
}) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-[14px] bg-[color-mix(in_oklch,black_40%,transparent)] p-3 shadow-[inset_0_0_0_1px_var(--hairline)]">
      <Image src={art} alt="" width={40} height={40} className="size-10 rounded" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="truncate text-xs text-[var(--text-muted)]">{artist}</p>
      </div>
      <MiniWaveform />
    </div>
  );
}