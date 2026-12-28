"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Marketing-only match card preview (fictional track and listeners). */
export function LandingHeroMatchVisual() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.figure
      className="sync-landing-match-preview"
      {...(reduceMotion
        ? {}
        : {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] },
          })}
    >
      <figcaption className="sr-only">
        Example match: fictional listeners in Tokyo and Berlin on the song Neon Meridian.
      </figcaption>
      <span className="sync-landing-match-preview__tag">Example</span>

      <div className="sync-landing-match-preview__card">
        <div className="sync-landing-match-preview__track">
          <LandingAlbumArt className="sync-landing-match-preview__art" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.9375rem] font-medium text-[var(--text-primary)]">
              Neon Meridian
            </p>
            <p className="truncate text-xs text-[var(--text-muted)]">Kai &amp; The Static</p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Same listen · last 24 hours
            </p>
          </div>
        </div>

        <ul className="sync-landing-match-preview__listeners">
          <ListenerChip
            name="Mei"
            city="Tokyo"
            gradient="linear-gradient(145deg, oklch(0.55 0.14 25), oklch(0.42 0.1 330))"
          />
          <ListenerChip
            name="Sven"
            city="Berlin"
            gradient="linear-gradient(145deg, oklch(0.52 0.12 250), oklch(0.4 0.08 200))"
          />
        </ul>
      </div>
    </motion.figure>
  );
}

function ListenerChip({
  name,
  city,
  gradient,
}: {
  name: string;
  city: string;
  gradient: string;
}) {
  return (
    <li className="sync-landing-match-preview__listener">
      <span
        className="sync-landing-match-preview__avatar"
        style={{ background: gradient }}
        aria-hidden
      >
        {name.slice(0, 1)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[0.8125rem] text-[var(--text-primary)]">{name}</span>
        <span className="block text-xs text-[var(--text-muted)]">{city}</span>
      </span>
    </li>
  );
}

function LandingAlbumArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 112 112"
      role="img"
      aria-label="Album artwork"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="landingArtBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="oklch(0.28 0.06 280)" />
          <stop offset="100%" stopColor="oklch(0.16 0.04 260)" />
        </linearGradient>
        <linearGradient id="landingArtBeam" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="oklch(0.78 0.18 145)" stopOpacity="0.9" />
          <stop offset="55%" stopColor="oklch(0.62 0.2 25)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="oklch(0.55 0.16 310)" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <rect width="112" height="112" rx="10" fill="url(#landingArtBase)" />
      <path
        d="M-8 88 L56 20 L120 52 L120 112 L-8 112 Z"
        fill="url(#landingArtBeam)"
        opacity="0.92"
      />
      <circle cx="82" cy="30" r="18" fill="oklch(0.85 0.14 95 / 35%)" />
      <path
        d="M18 78 Q40 58 62 72 T94 64"
        fill="none"
        stroke="oklch(0.92 0.02 145 / 55%)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}