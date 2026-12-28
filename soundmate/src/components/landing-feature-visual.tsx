import { cn } from "@/lib/utils";

export type LandingFeatureVisualKind = "liner" | "recap" | "feed" | "reactions";

export function LandingFeatureVisual({ kind }: { kind: LandingFeatureVisualKind }) {
  if (kind === "feed") {
    return (
      <div
        className={cn("sync-landing-feature-visual", "sync-landing-feature-visual--feed")}
        aria-hidden
      >
        <span />
        <span />
        <span />
        <span />
      </div>
    );
  }

  return (
    <div
      className={cn("sync-landing-feature-visual", `sync-landing-feature-visual--${kind}`)}
      aria-hidden
    />
  );
}