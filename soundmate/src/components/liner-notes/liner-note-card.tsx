import type { LinerNoteCard as LinerNoteCardType } from "@/lib/liner-notes/types";
import { cn } from "@/lib/utils";

export function LinerNoteCard({
  card,
  className,
}: {
  card: LinerNoteCardType;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)] p-4",
        className,
      )}
    >
      <p className="text-sync-label-tech text-[var(--sync-core)]">{card.index}</p>
      <h3 className="text-sync-label-tech mt-1 text-[var(--text-muted)]">
        {card.label}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
        {card.text}
      </p>
      {card.sources.length > 0 ? (
        <p className="mt-3 text-[11px] text-[var(--text-muted)]">
          {card.sources.map((s, i) => (
            <span key={`${s.name}-${i}`}>
              {i > 0 ? " · " : null}
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sync-link-underline hover:text-[var(--text-secondary)]"
                >
                  {s.name}
                </a>
              ) : (
                s.name
              )}
            </span>
          ))}
        </p>
      ) : null}
    </article>
  );
}