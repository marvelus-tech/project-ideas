"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/** Intrinsic artwork ratio (wordmark-4.png). */
const WORDMARK_ASPECT = 1907 / 580;

const VARIANT_HEIGHT_PX = {
  nav: 28,
  hero: 72,
} as const;

type Variant = keyof typeof VARIANT_HEIGHT_PX;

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
    height: 580,
    sizes: variant === "hero" ? "min(52vw, 14rem)" : "min(40vw, 6.5rem)",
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
  const height = VARIANT_HEIGHT_PX[variant];
  const width = Math.round(height * WORDMARK_ASPECT);

  return (
    <span
      className={cn("sync-wordmark", `sync-wordmark--${variant}`, className)}
    >
      <span
        className="sync-wordmark__stage"
        style={
          variant === "nav"
            ? ({
                width,
                height,
              } as React.CSSProperties)
            : undefined
        }
      >
        <WordmarkLayers variant={variant} priority={variant === "hero"} />
      </span>
    </span>
  );
}