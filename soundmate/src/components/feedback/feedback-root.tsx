"use client";

import { FeedbackDialog } from "@/components/feedback/feedback-dialog";
import { FeedbackProvider } from "@/components/feedback/feedback-context";

export function FeedbackRoot({ children }: { children: React.ReactNode }) {
  return (
    <FeedbackProvider>
      {children}
      <FeedbackDialog />
    </FeedbackProvider>
  );
}