"use client";

import { useCallback, useEffect, useState } from "react";

export function usePreviewDemo() {
  const [available, setAvailable] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/preview-demo/status");
      if (!res.ok) return;
      const data = (await res.json()) as { available?: boolean; active?: boolean };
      setAvailable(Boolean(data.available));
      setActive(Boolean(data.active));
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activate = useCallback(async () => {
    const res = await fetch("/api/preview-demo/activate", { method: "POST" });
    if (res.ok) await refresh();
  }, [refresh]);

  const deactivate = useCallback(async () => {
    await fetch("/api/preview-demo/deactivate", { method: "POST" });
    await refresh();
  }, [refresh]);

  return { available, active, ready, activate, deactivate, refresh };
}