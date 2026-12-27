import { MiniWaveform } from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";

export function EmptyOverlapState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <SyncSurface className="px-6 py-10 text-center">
      <div className="mx-auto flex justify-center">
        <MiniWaveform className="opacity-80" />
      </div>
      <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
        {body}
      </p>
    </SyncSurface>
  );
}