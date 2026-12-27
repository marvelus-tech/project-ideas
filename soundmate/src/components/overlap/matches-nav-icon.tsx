import type { SVGProps } from "react";

/** Ripple icon — sound leaving a point (Overlap direction). */
export function MatchesNavIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="1.75" fill="currentColor" />
      <path
        d="M12 7.5a4.5 4.5 0 0 1 0 9M12 5a7 7 0 0 1 0 14M12 9.5a2 2 0 0 1 0 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}