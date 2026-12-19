"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type MarketingMenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

const MarketingMenuContext = createContext<MarketingMenuContextValue | null>(null);

export function MarketingMenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const toggle = useCallback(() => setOpen((v) => !v), []);

  const value = useMemo(
    () => ({
      open,
      setOpen,
      toggle,
      triggerRef,
    }),
    [open, toggle],
  );

  return (
    <MarketingMenuContext.Provider value={value}>{children}</MarketingMenuContext.Provider>
  );
}

export function useMarketingMenu() {
  const ctx = useContext(MarketingMenuContext);
  if (!ctx) {
    throw new Error("useMarketingMenu must be used within MarketingMenuProvider");
  }
  return ctx;
}

/** Safe for routes outside marketing menu (e.g. visualizer); returns closed when no provider. */
export function useMarketingMenuOptional() {
  return useContext(MarketingMenuContext);
}