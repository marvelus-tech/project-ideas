"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type VisualizerTrackContextValue = {
  trackId: string | null;
  setTrackId: (trackId: string | null) => void;
};

const VisualizerTrackContext = createContext<VisualizerTrackContextValue | null>(
  null,
);

export function VisualizerTrackProvider({ children }: { children: ReactNode }) {
  const [trackId, setTrackIdState] = useState<string | null>(null);
  const setTrackId = useCallback((id: string | null) => {
    setTrackIdState(id);
  }, []);
  const value = useMemo(
    () => ({ trackId, setTrackId }),
    [trackId, setTrackId],
  );
  return (
    <VisualizerTrackContext.Provider value={value}>
      {children}
    </VisualizerTrackContext.Provider>
  );
}

export function useVisualizerTrackId() {
  return useContext(VisualizerTrackContext)?.trackId ?? null;
}

export function useVisualizerTrackSetter() {
  const ctx = useContext(VisualizerTrackContext);
  if (!ctx) {
    throw new Error("useVisualizerTrackSetter requires VisualizerTrackProvider");
  }
  return ctx.setTrackId;
}