import Link from "next/link";
import { SyncdifyWordmark } from "@/components/syncdify-wordmark";

export default function NotFound() {
  return (
    <div className="mesh-atmosphere sync-noise flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="sync-brand-link mb-10">
        <SyncdifyWordmark variant="nav" />
      </Link>
      <h1 className="text-display-md text-balance text-[var(--text-primary)]">
        This page is off the playlist.
      </h1>
      <p className="mt-4 max-w-sm text-pretty text-[var(--text-secondary)]">
        The link may be broken or the page may have moved. Head back to Syncdify to find your
        overlap.
      </p>
      <Link href="/" className="sync-cta-filled sync-cta-filled--signal mt-8 h-11 px-6">
        Back home
      </Link>
    </div>
  );
}