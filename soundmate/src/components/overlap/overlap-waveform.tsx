"use client";

import { useId, useMemo } from "react";
import { cn } from "@/lib/utils";

function waveBars(n: number, seed: number, env: (t: number) => number) {
  let s = seed;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out.push(Math.max(0.06, env(t) * (0.45 + 0.55 * r())));
  }
  return out;
}

type OverlapWaveformProps = {
  width?: number;
  height?: number;
  barCount?: number;
  className?: string;
  showLabels?: boolean;
  compact?: boolean;
};

export function OverlapWaveform({
  width = 640,
  height = 120,
  barCount = 72,
  className,
  showLabels = false,
  compact = false,
}: OverlapWaveformProps) {
  const uid = useId().replace(/:/g, "");
  const { bw, mid, bars } = useMemo(() => {
    const n = compact ? 40 : barCount;
    const gap = compact ? 2 : 3;
    const bw = (width - gap * (n - 1)) / n;
    const mid = height / 2;
    const A = waveBars(
      n,
      7,
      (t) => 0.35 + 0.65 * Math.exp(-Math.pow((t - 0.42) / 0.28, 2)),
    );
    const B = waveBars(
      n,
      19,
      (t) => 0.35 + 0.65 * Math.exp(-Math.pow((t - 0.58) / 0.28, 2)),
    );
    const bars: {
      x: number;
      ha: number;
      hb: number;
      inO: boolean;
    }[] = [];
    for (let i = 0; i < n; i++) {
      const x = i * (bw + gap);
      const t = i / (n - 1);
      const inO = t > 0.36 && t < 0.64;
      const ha = A[i] * (mid - 4);
      const hb = B[i] * (mid - 4);
      bars.push({ x, ha, hb, inO });
    }
    return { bw, mid, bars };
  }, [barCount, compact, height, width]);

  return (
    <div className={cn("relative w-full", className)}>
      {showLabels ? (
        <div className="mb-2 flex justify-between text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2 rounded-sm bg-[var(--sync-signal)]"
              aria-hidden
            />
            Your last 24 hours
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2 rounded-sm bg-[#E8E4D6]/80"
              aria-hidden
            />
            Their last 24 hours
          </span>
        </div>
      ) : null}
      <div className="relative">
        <div
          className="pointer-events-none absolute bottom-2 left-1/2 top-4 w-[28%] -translate-x-1/2 rounded-xl bg-gradient-to-b from-[color-mix(in_srgb,var(--sync-signal)_10%,transparent)] to-[color-mix(in_srgb,var(--sync-signal)_3%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--sync-signal)_22%,transparent)]"
          aria-hidden
        />
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label="Mirrored listening histories with a highlighted overlap"
        >
          <defs>
            <linearGradient id={`gA-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C8FF6A" />
              <stop offset="1" stopColor="#3FAE4A" />
            </linearGradient>
            <linearGradient id={`gB-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#E8E4D6" stopOpacity="0.85" />
              <stop offset="1" stopColor="#E8E4D6" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          {bars.map((b, i) => {
            const ca = b.inO ? "#D6FF8A" : `url(#gA-${uid})`;
            const cb = b.inO ? "#B4FA4B" : `url(#gB-${uid})`;
            return (
              <g key={i}>
                <rect
                  x={b.x}
                  y={mid - 2 - b.ha}
                  width={bw}
                  height={b.ha}
                  rx={bw / 2}
                  fill={ca}
                  opacity={b.inO ? 1 : 0.9}
                />
                <rect
                  x={b.x}
                  y={mid + 2}
                  width={bw}
                  height={b.hb}
                  rx={bw / 2}
                  fill={cb}
                  opacity={b.inO ? 0.95 : 0.8}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function MiniWaveform({
  className,
  color = "#B4FA4B",
}: {
  className?: string;
  color?: string;
}) {
  const bars = useMemo(() => waveBars(28, 11, (t) => 0.4 + 0.6 * Math.sin(Math.PI * t)), []);
  const h = 18;
  const w = 56;
  const gap = 1.2;
  const bw = (w - gap * (bars.length - 1)) / bars.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("shrink-0", className)} aria-hidden>
      {bars.map((bh, i) => {
        const barH = bh * h;
        return (
          <rect
            key={i}
            x={i * (bw + gap)}
            y={(h - barH) / 2}
            width={bw}
            height={barH}
            rx={bw / 2}
            fill={color}
          />
        );
      })}
    </svg>
  );
}