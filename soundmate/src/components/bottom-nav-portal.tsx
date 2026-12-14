"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BottomNav } from "@/components/bottom-nav";

/** Mount fixed nav on document.body so it is not affected by scroll/transform ancestors. */
export function BottomNavPortal() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(<BottomNav />, document.body);
}