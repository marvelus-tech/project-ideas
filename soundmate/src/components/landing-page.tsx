"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  FullscreenMenuOverlay,
  MenuTriggerButton,
} from "@/components/fullscreen-menu-overlay";
import { FeedbackLink } from "@/components/feedback/feedback-link";
import { SocialConnectRail } from "@/components/social-connect-rail";
import {
  SpotifyConnectAgreement,
  SpotifyPoweredFooter,
} from "@/components/spotify/spotify-ui";
import { SyncdifyWordmark } from "@/components/syncdify-wordmark";
import { LandingHeroMatchVisual } from "@/components/landing-hero-match-visual";
import { LANDING_HERO_FOOTER_CREDITS } from "@/components/landing-hero-demo-data";
import {
  LandingFeatureVisual,
  type LandingFeatureVisualKind,
} from "@/components/landing-feature-visual";

const SPOTIFY_CONNECT = "/api/auth/spotify";

const steps = [
  {
    title: "Connect and listen",
    body: "Link Spotify and play like you already do.",
  },
  {
    title: "We keep matching in the background",
    body: "Close the tab. We still check every few minutes for new overlaps.",
  },
  {
    title: "Open Matches",
    body: "See who shared a song. Say hi when it feels right.",
  },
] as const;

const productFeatures: {
  title: string;
  body: string;
  visual: LandingFeatureVisualKind;
}[] = [
  {
    title: "Liner notes",
    body: "Little facts on Now Playing when you want a conversation starter.",
    visual: "liner",
  },
  {
    title: "Your last 24 hours",
    body: "A private recap of today on Home—just for you.",
    visual: "recap",
  },
  {
    title: "Listening feed",
    body: "Share recent plays with someone you\u2019re connected to, if you want to.",
    visual: "feed",
  },
  {
    title: "Reactions and near misses",
    body: "React on a friend\u2019s feed. Almost synced on the same track? We\u2019ll point you to it on Matches.",
    visual: "reactions",
  },
];

const trust = [
  "Choose whether your country shows on match cards. We don\u2019t use your precise location.",
  "We delete your listening history 24 hours after each play. Match cards only keep the shared song for three days.",
  "Matching, sharing, and disconnecting are always yours to control.",
  "Preview songs inside Syncdify; open Spotify when you want the full track.",
] as const;

const faqs = [
  {
    q: "Do I need to keep Syncdify open?",
    a: "No. When you come back, you\u2019ll find your matches from the past three days.",
  },
  {
    q: "Why three days on Matches?",
    a: "Busy schedules and time zones shouldn\u2019t erase a good overlap. Each match gets up to 72 hours from when you shared the song.",
  },
  {
    q: "What does Syncdify read from Spotify?",
    a: "Recent and now-playing tracks—title, artist, art, and play time. We never post for you.",
  },
  {
    q: "Can people see my whole library?",
    a: "No. Just shared-song match cards, unless you opt in to share your last day with a connection.",
  },
  {
    q: "Is Syncdify free?",
    a: "Matching, chat, liner notes, and the listening feed are free.",
  },
] as const;

const reveal = (reduceMotion: boolean, delay = 0) =>
  reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] as const },
      };

function ConnectCta({
  className,
  label = "Connect Spotify",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <Link
      href={SPOTIFY_CONNECT}
      className={cn("sync-cta-filled sync-cta-filled--broadcast sync-landing-cta", className)}
    >
      {label}
    </Link>
  );
}

function SectionTitle({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 id={id} className={cn("sync-landing-section-title text-balance", className)}>
      {children}
    </h2>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="sync-faq group">
      <summary className="text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]">
        <span className="text-[0.875rem] font-normal text-[var(--text-primary)] min-w-0 flex-1">
          {q}
        </span>
        <span className="sync-faq-icon" aria-hidden />
      </summary>
      <p className="sync-faq-body sync-landing-body text-pretty">{a}</p>
    </details>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="sync-landing relative min-h-dvh">
      <FullscreenMenuOverlay />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-[var(--surface-void)]"
      >
        Skip to content
      </a>

      <header className="sync-landing-header sticky top-0 z-20">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 sync-page-inset">
          <Link href="/" className="sync-brand-link shrink-0">
            <SyncdifyWordmark variant="nav" />
          </Link>
          <nav
            className="flex items-center gap-3 sm:gap-5 text-[0.8125rem] font-normal text-[var(--text-secondary)]"
            aria-label="Primary"
          >
            <Link
              href={SPOTIFY_CONNECT}
              className="sync-landing-nav-cta sync-cta-filled sync-cta-filled--broadcast"
            >
              Connect
            </Link>
            <MenuTriggerButton />
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl sync-page-inset pb-28 pt-12 sm:pt-16 lg:pt-20">
        <section className="sync-hero-broadcast grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <motion.div
            className="sync-hero-broadcast__inner text-center lg:col-span-6 lg:text-left"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                })}
          >
            <div className="mx-auto flex justify-center lg:mx-0 lg:justify-start">
              <SyncdifyWordmark variant="hero" className="sync-landing-hero-wordmark" />
            </div>
            <h1 className="sync-landing-hero-title mt-8 text-balance min-w-0">
              Meet people through the music you play.
            </h1>
            <p className="sync-landing-hero-lead mx-auto mt-5 max-w-[22rem] text-pretty sm:max-w-md lg:mx-0">
              Link Spotify and keep listening. We&apos;ll find others on your songs—even when
              you&apos;re away.
            </p>
            <div className="sync-landing-cta-stack mt-8 items-center lg:items-start">
              <ConnectCta />
              <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem] leading-relaxed lg:text-left" />
            </div>
          </motion.div>

          <div className="sync-hero-broadcast__inner lg:col-span-6">
            <LandingHeroMatchVisual />
          </div>
        </section>

        <section
          id="features"
          className="sync-section-gap scroll-mt-24"
          aria-labelledby="features-heading"
        >
          <motion.div className="max-w-xl" {...reveal(!!reduceMotion)}>
            <SectionTitle id="features-heading">What you get</SectionTitle>
            <p className="sync-landing-body mt-3 text-pretty">
              A little more context around the tracks you share.
            </p>
          </motion.div>
          <ul className="mt-12 grid list-none gap-10 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-12">
            {productFeatures.map((item, i) => (
              <motion.li
                key={item.title}
                className="flex gap-5"
                {...reveal(!!reduceMotion, i * 0.04)}
              >
                <LandingFeatureVisual kind={item.visual} />
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-[0.9375rem] font-normal tracking-tight text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="sync-landing-body mt-2">{item.body}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>

        <section
          id="how"
          className="sync-section-gap scroll-mt-24"
          aria-labelledby="how-heading"
        >
          <motion.div {...reveal(!!reduceMotion)}>
            <SectionTitle id="how-heading">How it works</SectionTitle>
            <p className="sync-landing-body mt-3 max-w-md text-pretty">Three steps. Your pace.</p>
          </motion.div>
          <ol className="mt-10 grid list-none gap-0 border-y border-[var(--hairline)] lg:grid-cols-3 lg:gap-10 lg:border-y-0 lg:py-0">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                className={cn(
                  "border-b border-[var(--hairline)] py-8",
                  "lg:border-b-0 lg:py-0 lg:pl-10 lg:first:pl-0 lg:border-l lg:first:border-l-0",
                )}
                {...reveal(!!reduceMotion, i * 0.05)}
              >
                <span className="font-mono text-xs tracking-widest text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[0.9375rem] font-normal tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="sync-landing-body mt-2 max-w-xs text-pretty">{step.body}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        <section className="sync-section-gap" aria-labelledby="trust-heading">
          <motion.div
            className="sync-landing-trust-panel mx-auto max-w-2xl rounded-xl border border-[var(--hairline)] px-6 py-8 sm:px-10 sm:py-10"
            {...reveal(!!reduceMotion)}
          >
            <SectionTitle id="trust-heading" className="text-center sm:text-left">
              Trust
            </SectionTitle>
            <ul className="mt-6 list-none space-y-4">
              {trust.map((line) => (
                <li key={line} className="sync-landing-body text-pretty sm:text-left">
                  {line}
                </li>
              ))}
            </ul>
          </motion.div>
        </section>

        <section className="sync-section-gap" aria-labelledby="faq-heading">
          <motion.div className="mx-auto max-w-3xl" {...reveal(!!reduceMotion)}>
            <SectionTitle id="faq-heading">FAQ</SectionTitle>
            <div className="mt-8 border-t border-[var(--hairline)]">
              {faqs.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </motion.div>
        </section>

        <section className="sync-section-gap border-t border-[var(--hairline)] pt-16 text-center">
          <motion.div className="mx-auto max-w-md" {...reveal(!!reduceMotion)}>
            <SectionTitle id="closing-heading">Start with a song</SectionTitle>
            <p className="sync-landing-body mt-3 text-pretty">Link Spotify when you&apos;re ready.</p>
            <div className="sync-landing-cta-stack mt-6">
              <ConnectCta />
              <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem]" />
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-[var(--hairline)]">
        <SocialConnectRail />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center select-none"
          aria-hidden
        >
          <span className="text-display-xl translate-y-[28%] bg-clip-text font-[family-name:var(--font-display)] lowercase text-transparent opacity-40 [background-image:var(--gradient-wordmark)]">
            syncdify
          </span>
        </div>

        <div className="relative mx-auto max-w-6xl sync-page-inset pb-24 pt-12 sm:pb-28">
          <div className="grid gap-12 sm:grid-cols-2">
            <div>
              <Link href="/" className="sync-brand-link inline-flex">
                <SyncdifyWordmark variant="nav" />
              </Link>
              <p className="sync-landing-body mt-4">
                © {new Date().getFullYear()} MarvelUs Intel LLC
              </p>
              <SpotifyPoweredFooter className="mt-3" />
              <p className="sync-landing-footer-credits mt-4 max-w-sm">
                {LANDING_HERO_FOOTER_CREDITS}
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <p className="text-sync-label-tech mb-3 text-[var(--text-muted)]">Explore</p>
                <ul className="space-y-2 text-[0.8125rem]">
                  <li>
                    <a
                      href="#features"
                      className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      What you get
                    </a>
                  </li>
                  <li>
                    <a
                      href="#how"
                      className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq-heading"
                      className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-sync-label-tech mb-3 text-[var(--text-muted)]">Legal</p>
                <ul className="space-y-2 text-[0.8125rem]">
                  <li>
                    <Link
                      href="/privacy"
                      className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Terms
                    </Link>
                  </li>
                  <li>
                    <FeedbackLink
                      className="sync-link-underline text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      tags={{ pageLabel: "Landing", pagePath: "/" }}
                    />
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}