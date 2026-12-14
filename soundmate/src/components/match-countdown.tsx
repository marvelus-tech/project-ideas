"use client";

import { useEffect, useState } from "react";
import { formatConnectCountdown } from "@/lib/match-expiry";

export function MatchCountdown({ expiresAt }: { expiresAt: string }) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    const tick = () => {
      const ms = new Date(expiresAt).getTime() - Date.now();
      setLabel(formatConnectCountdown(ms));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const expired = label === "Expired";

  return (
    <p
      className={
        expired
          ? "text-xs font-medium text-muted-foreground"
          : "text-xs font-medium text-[var(--brand)]"
      }
    >
      {expired ? "Connect window expired" : label}
    </p>
  );
}