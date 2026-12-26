"use client";

import Link from "next/link";
import { FeedbackLink } from "@/components/feedback/feedback-link";
import { SpotifyPoweredFooter } from "@/components/spotify/spotify-ui";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useFeedback } from "@/components/feedback/feedback-context";

const PAGE_LABELS: Record<string, string> = {
  "/home": "Now playing",
  "/matches": "Matches",
  "/chat": "Chats",
  "/settings": "Settings",
};

export function AppFooter() {
  const pathname = usePathname();
  const { setTags } = useFeedback();
  const pageLabel = PAGE_LABELS[pathname] ?? null;

  useEffect(() => {
    setTags({
      pageLabel,
      pagePath: pathname,
    });
  }, [pageLabel, pathname, setTags]);

  return (
    <footer className="mt-10 border-t border-[var(--hairline)] pt-4 pb-2 text-center text-[12px] text-[var(--text-muted)]">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <Link href="/privacy" className="sync-link-underline hover:text-[var(--text-secondary)]">
          Privacy
        </Link>
        <span aria-hidden>·</span>
        <Link href="/terms" className="sync-link-underline hover:text-[var(--text-secondary)]">
          Terms
        </Link>
        <span aria-hidden>·</span>
        <FeedbackLink
          className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          tags={{ pageLabel, pagePath: pathname }}
        />
        <span aria-hidden>·</span>
        <SpotifyPoweredFooter className="inline-flex text-[12px]" />
      </div>
    </footer>
  );
}