"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

type Variant = "nav" | "hero";

function WordmarkLayers({
  variant,
  priority,
}: {
  variant: Variant;
  priority?: boolean;
}) {
  const shared = {
    src: "/brand/syncdify-wordmark.png",
    width: 1907,
    height: 512,
    sizes: variant === "hero" ? "min(60vw, 360px)" : "34px",
    draggable: false as const,
    priority,
  };

  return (
    <>
      <Image
        {...shared}
        alt="Syncdify"
        className="sync-wordmark__layer sync-wordmark__base"
      />
      <Image
        {...shared}
        alt=""
        aria-hidden
        className="sync-wordmark__layer sync-wordmark__chroma sync-wordmark__chroma--mag"
      />
      <Image
        {...shared}
        alt=""
        aria-hidden
        className="sync-wordmark__layer sync-wordmark__chroma sync-wordmark__chroma--grn"
      />
      <Image
        {...shared}
        alt=""
        aria-hidden
        className="sync-wordmark__layer sync-wordmark__band sync-wordmark__band--a"
      />
      <Image
        {...shared}
        alt=""
        aria-hidden
        className="sync-wordmark__layer sync-wordmark__band sync-wordmark__band--b"
      />
      <Image
        {...shared}
        alt=""
        aria-hidden
        className="sync-wordmark__layer sync-wordmark__band sync-wordmark__band--c"
      />
    </>
  );
}

export function SyncdifyWordmark({
  variant = "nav",
  className,
}: {
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn("sync-wordmark", `sync-wordmark--${variant}`, className)}
    >
      <span className="sync-wordmark__stage">
        <WordmarkLayers variant={variant} priority={variant === "hero"} />
      </span>
    </span>
  );
}