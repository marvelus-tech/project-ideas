"use client";

import { useEffect, useState } from "react";
import { formatConnectCountdown } from "@/lib/match-expiry";

export function MatchCountdown({
  expiresAt,
  onExpire,
}: {
  expiresAt: string;
  onExpire?: () => void;
}) {
  const [label, setLabel] = useState("");
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let fired = false;
    const tick = () => {
      const ms = new Date(expiresAt).getTime() - Date.now();
      const nextExpired = ms <= 0;
      setLabel(formatConnectCountdown(ms));
      setExpired(nextExpired);
      if (nextExpired && !fired) {
        fired = true;
        onExpire?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  return (
    <p
      role="timer"
      aria-live="polite"
      className={
        expired
          ? "text-xs font-medium text-muted-foreground"
          : "text-xs font-medium tabular-nums text-[var(--brand)]"
      }
    >
      {expired ? "Connect window expired" : label}
    </p>
  );
}