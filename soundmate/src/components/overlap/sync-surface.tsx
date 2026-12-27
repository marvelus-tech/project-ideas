import { cn } from "@/lib/utils";

type Level = "panel" | "raised";

const levelClass: Record<Level, string> = {
  panel:
    "bg-gradient-to-b from-[color-mix(in_oklch,var(--surface-raised)_92%,white_3%)] to-[color-mix(in_oklch,var(--surface-panel)_96%,black_4%)]",
  raised:
    "bg-gradient-to-b from-[color-mix(in_oklch,var(--surface-raised)_95%,white_2%)] to-[color-mix(in_oklch,var(--surface-panel)_98%,black_2%)]",
};

export function SyncSurface({
  level = "panel",
  className,
  children,
  accentWash,
  ...props
}: React.ComponentProps<"div"> & {
  level?: Level;
  accentWash?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[22px] shadow-[0_0_0_1px_color-mix(in_oklch,var(--cream)_12%,transparent),0_24px_50px_-28px_rgba(0,0,0,0.9),inset_0_1px_0_color-mix(in_oklch,white_6%,transparent)]",
        levelClass[level],
        className,
      )}
      {...props}
    >
      {accentWash ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background: accentWash,
          }}
          aria-hidden
        />
      ) : null}
      <div className="relative">{children}</div>
    </div>
  );
}