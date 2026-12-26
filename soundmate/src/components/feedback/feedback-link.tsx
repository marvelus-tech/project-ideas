"use client";

import type { ReactNode } from "react";
import { useFeedback } from "@/components/feedback/feedback-context";
import { cn } from "@/lib/utils";

export function FeedbackLink({
  className,
  children = "Feedback",
  tags,
  onActivate,
}: {
  className?: string;
  children?: ReactNode;
  onActivate?: () => void;
  tags?: {
    pageLabel?: string | null;
    pagePath?: string | null;
    trackLabel?: string | null;
    trackId?: string | null;
  };
}) {
  const { openFeedback } = useFeedback();
  return (
    <button
      type="button"
      className={cn("sync-link-underline", className)}
      onClick={() => {
        openFeedback(tags);
        onActivate?.();
      }}
    >
      {children}
    </button>
  );
}