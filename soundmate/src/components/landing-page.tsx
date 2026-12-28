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

const SPOTIFY_CONNECT = "/api/auth/spotify";

const steps = [
  {
    title: "Connect and listen",
    body: "Link Spotify and play as usual. We match on the exact same tracks.",
  },
  {
    title: "Matching in the background",
    body: "Close the app. We check Spotify about every five minutes for new overlaps.",
  },
  {
    title: "Meet on Matches",
    body: "See who shared a song. Connect and chat when you\u2019re both ready—up to three days.",
  },
] as const;

const productFeatures = [
  {
    title: "Liner notes",
    body: "Quick facts on Now Playing to open a conversation.",
  },
  {
    title: "Your last 24 hours",
    body: "A private recap of today\u2019s listening on Home.",
  },
  {
    title: "Listening feed",
    body: "Optionally share recent plays with a connection.",
  },
  {
    title: "Reactions and near misses",
    body: "React on a connection\u2019s feed. If you played the same song within about 30 minutes but do not have a match card yet, we surface it on Matches.",
  },
] as const;

const trust = [
  "Show or hide your country on match cards in Settings. Never your exact location.",
  "We delete your listening history 24 hours after each play. Match cards only keep the shared song for three days.",
  "You control matching, sharing, and disconnecting.",
  "Preview tracks from Spotify in-app; full playback stays in Spotify.",
] as const;

const faqs = [
  {
    q: "Do I need to keep Syncdify open?",
    a: "No. We match when two people played the same song within 24 hours. When you return, you'll find your matches from the past three days.",
  },
  {
    q: "Why three days on Matches?",
    a: "So time zones and busy days do not erase a connection. Each match stays up to 72 hours from when you overlapped.",
  },
  {
    q: "What does Syncdify read from Spotify?",
    a: "Recent and now-playing tracks—title, artist, art, and play time. We never post for you.",
  },
  {
    q: "Can people see my whole library?",
    a: "No. Only match cards for shared songs, unless you opt in to share your last day with a connection.",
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
  broadcast,
}: {
  className?: string;
  label?: string;
  broadcast?: boolean;
}) {
  return (
    <Link
      href={SPOTIFY_CONNECT}
      className={cn(
        "sync-cta-filled",
        broadcast && "sync-cta-filled--broadcast",
        className,
      )}
    >
      {label}
    </Link>
  );
}

function LandingSplitSection({
  sectionId,
  titleId,
  title,
  intro,
  children,
  reduceMotion,
  className,
}: {
  sectionId?: string;
  titleId: string;
  title: string;
  intro?: string;
  children: ReactNode;
  reduceMotion: boolean;
  className?: string;
}) {
  return (
    <section
      id={sectionId}
      className={cn("sync-section-gap scroll-mt-24", className)}
      aria-labelledby={titleId}
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
        <motion.div className="lg:col-span-4" {...reveal(reduceMotion)}>
          <h2 id={titleId} className="sync-landing-section-title text-balance">
            {title}
          </h2>
          {intro ? (
            <p className="sync-landing-body mt-3 max-w-sm text-pretty">{intro}</p>
          ) : null}
        </motion.div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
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

function HeroMatchIllustration({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.figure
      className="sync-landing-illustration"
      {...(reduceMotion
        ? {}
        : {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.45, delay: 0.08 },
          })}
    >
      <figcaption className="sr-only">
        Illustration: two listeners in different places matched on the same song within 24 hours. Not
        live data.
      </figcaption>
      <p className="sync-landing-illustration__label">Illustration</p>

      <div className="sync-landing-illustration__scene" aria-hidden>
        <div className="sync-landing-illustration__listener">
          <span className="sync-landing-illustration__avatar" />
          <span className="sync-landing-illustration__place">Tokyo</span>
        </div>

        <div className="sync-landing-illustration__track">
          <span className="sync-landing-illustration__art" />
          <span className="sync-landing-illustration__track-title">Same song</span>
          <span className="sync-landing-illustration__track-meta">Within 24 hours</span>
        </div>

        <div className="sync-landing-illustration__listener sync-landing-illustration__listener--right">
          <span className="sync-landing-illustration__avatar" />
          <span className="sync-landing-illustration__place">Berlin</span>
        </div>
      </div>

      <p className="sync-landing-body mt-4 text-[0.8125rem] text-pretty">
        Two people, different places—matched when they play the same track. Sample scene, not live
        activity.
      </p>
    </motion.figure>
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
            className="flex items-center gap-4 sm:gap-5 text-[0.8125rem] font-normal text-[var(--text-secondary)]"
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
            className="sync-hero-broadcast__inner text-center lg:col-span-7 lg:text-left"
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
              Meet listeners worldwide through the music you already play.
            </h1>
            <p className="sync-landing-hero-lead mx-auto mt-5 max-w-md text-pretty lg:mx-0">
              Connect Spotify and listen as usual. We&apos;ll find people who play the same songs,
              even while you&apos;re away. Matches stay on your list for three days.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 lg:items-start">
              <ConnectCta broadcast />
              <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem] leading-relaxed lg:text-left" />
            </div>
          </motion.div>

          <div className="sync-hero-broadcast__inner lg:col-span-5">
            <HeroMatchIllustration reduceMotion={!!reduceMotion} />
          </div>
        </section>

        <LandingSplitSection
          sectionId="features"
          titleId="features-heading"
          title="What you get"
          intro="Facts, recaps, and chat starters around the tracks you share."
          reduceMotion={!!reduceMotion}
        >
          <ul className="list-none border-t border-[var(--hairline)]">
            {productFeatures.map((item, i) => (
              <motion.li
                key={item.title}
                className="border-b border-[var(--hairline)] py-6"
                {...reveal(!!reduceMotion, i * 0.03)}
              >
                <h3 className="text-[0.9375rem] font-normal tracking-tight text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="sync-landing-body mt-2 max-w-lg">{item.body}</p>
              </motion.li>
            ))}
          </ul>
        </LandingSplitSection>

        <LandingSplitSection
          sectionId="how"
          titleId="how-heading"
          title="How it works"
          intro="Three steps. Your music, your pace."
          reduceMotion={!!reduceMotion}
        >
          <ol className="list-none border-t border-[var(--hairline)] lg:grid lg:grid-cols-3 lg:gap-8 lg:border-t-0 lg:pt-0">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                className={cn(
                  "border-b border-[var(--hairline)] py-8",
                  "lg:border-b-0 lg:py-0 lg:pl-8 lg:first:pl-0 lg:border-l lg:first:border-l-0 lg:border-[var(--hairline)]",
                )}
                {...reveal(!!reduceMotion, i * 0.05)}
              >
                <span className="font-mono text-xs tracking-widest text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[0.9375rem] font-normal tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="sync-landing-body mt-2 text-pretty">{step.body}</p>
              </motion.li>
            ))}
          </ol>
        </LandingSplitSection>

        <LandingSplitSection
          titleId="trust-heading"
          title="Trust"
          reduceMotion={!!reduceMotion}
        >
          <ul className="list-none space-y-5 border-t border-[var(--hairline)] pt-6 lg:pt-0 lg:border-t-0">
            {trust.map((line, i) => (
              <motion.li key={line} className="sync-landing-body max-w-lg text-pretty" {...reveal(!!reduceMotion, i * 0.03)}>
                {line}
              </motion.li>
            ))}
          </ul>
        </LandingSplitSection>

        <LandingSplitSection titleId="faq-heading" title="FAQ" reduceMotion={!!reduceMotion}>
          <div className="border-t border-[var(--hairline)]">
            {faqs.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </LandingSplitSection>

        <section className="sync-section-gap border-t border-[var(--hairline)] pt-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-14">
            <motion.div className="text-center lg:col-span-4 lg:text-left" {...reveal(!!reduceMotion)}>
              <h2 className="sync-landing-section-title">Start with a song</h2>
            </motion.div>
            <motion.div
              className="flex flex-col items-center gap-3 lg:col-span-8 lg:items-start"
              {...reveal(!!reduceMotion, 0.04)}
            >
              <p className="sync-landing-body max-w-sm text-center text-pretty lg:text-left">
                Connect Spotify and turn on matching.
              </p>
              <ConnectCta broadcast />
              <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem] lg:text-left" />
            </motion.div>
          </div>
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