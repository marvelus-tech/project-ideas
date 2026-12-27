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
        "inline-block whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] sm:text-[11px] sm:tracking-[0.08em]",
        className,
      )}
    >
      {children ?? EXAMPLE_LABEL}
    </span>
  );
}