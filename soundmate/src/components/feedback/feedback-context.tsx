"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type FeedbackContextTags = {
  pageLabel?: string | null;
  pagePath?: string | null;
  trackLabel?: string | null;
  trackId?: string | null;
};

type FeedbackContextValue = {
  open: boolean;
  tags: FeedbackContextTags;
  openFeedback: (tags?: FeedbackContextTags) => void;
  closeFeedback: () => void;
  setTags: (tags: FeedbackContextTags) => void;
};

const FeedbackCtx = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<FeedbackContextTags>({});

  const openFeedback = useCallback((next?: FeedbackContextTags) => {
    if (next) setTags((prev) => ({ ...prev, ...next }));
    setOpen(true);
  }, []);

  const closeFeedback = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({
      open,
      tags,
      openFeedback,
      closeFeedback,
      setTags,
    }),
    [open, tags, openFeedback, closeFeedback],
  );

  return <FeedbackCtx.Provider value={value}>{children}</FeedbackCtx.Provider>;
}

export function useFeedback() {
  const ctx = useContext(FeedbackCtx);
  if (!ctx) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }
  return ctx;
}