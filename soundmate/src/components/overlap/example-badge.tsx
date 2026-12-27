import { cn } from "@/lib/utils";
import { EXAMPLE_LABEL } from "@/lib/example-fixtures";

export function ExampleBadge({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]",
        className,
      )}
    >
      {children ?? EXAMPLE_LABEL}
    </span>
  );
}