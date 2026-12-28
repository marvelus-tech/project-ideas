"use client";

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

const cities = ["Tokyo", "Berlin", "Melbourne", "São Paulo", "Lagos"];

const keyBenefits = [
  {
    title: "Matching while you\u2019re away",
    body: "We keep checking Spotify in the background so new listeners can still appear.",
  },
  {
    title: "Three days to connect",
    body: "Same song within 24 hours. Each match stays on your list for 72 hours.",
  },
] as const;

const steps = [
  {
    title: "Connect and listen",
    body: "Link Spotify. We find people on the exact same songs you play.",
  },
  {
    title: "We keep matching while you\u2019re away",
    body: "Close the app. We check Spotify about every five minutes for new matches.",
  },
  {
    title: "Open Matches",
    body: "See who shared a song. Connect and chat when you\u2019re both ready—up to three days.",
  },
] as const;

const productFeatures = [
  {
    title: "Liner notes",
    body: "Quick facts on Now Playing to start a conversation.",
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
    body: "React to shared tracks. We nudge you when the same song lined up close in time but is not matched yet.",
  },
] as const;

const trust = [
  "Show or hide your country on match cards in Settings. Never your exact location.",
  "Stored plays delete about 24 hours after you listen. Match cards keep only the shared song for three days.",
  "You control matching, sharing, and disconnecting.",
  "Playback stays in Spotify—we never host music in-app.",
] as const;

const faqs = [
  {
    q: "Do I need to keep Syncdify open?",
    a: "No. We match when two people played the same song within 24 hours. When you return, Matches shows everyone from the past three days.",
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

function SectionHeader({
  title,
  kicker,
  id,
}: {
  title: string;
  kicker?: string;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3">
      <h2 id={id} className="sync-landing-section-title text-balance min-w-0">
        {title}
      </h2>
      {kicker ? (
        <p className="text-sync-label-tech shrink-0 text-[var(--text-muted)]">{kicker}</p>
      ) : null}
    </div>
  );
}

function IndexRow({
  index,
  title,
  body,
  reduceMotion,
  delay,
}: {
  index: string;
  title: string;
  body: string;
  reduceMotion: boolean;
  delay: number;
}) {
  return (
    <motion.li
      className="grid gap-3 border-b border-[var(--hairline)] py-8 sm:grid-cols-[2.75rem_1fr] sm:gap-10 sm:py-10"
      {...reveal(reduceMotion, delay)}
    >
      <span className="font-mono text-xs tracking-widest text-[var(--text-muted)]">
        {index}
      </span>
      <div className="min-w-0">
        <h3 className="text-[0.9375rem] font-medium tracking-tight text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="sync-landing-body mt-2 max-w-md">{body}</p>
      </div>
    </motion.li>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="sync-faq group">
      <summary className="text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]">
        <span className="text-[0.875rem] font-medium text-[var(--text-primary)] min-w-0 flex-1">
          {q}
        </span>
        <span className="sync-faq-icon" aria-hidden />
      </summary>
      <p className="sync-faq-body sync-landing-body max-w-lg text-pretty">{a}</p>
    </details>
  );
}

function HeroSignalPanel({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="relative overflow-hidden sync-landing-signal-panel">
      <div className="sync-landing-signal-panel__glow" aria-hidden />
      <motion.div
        className="relative z-[1] flex min-h-0 flex-1 flex-col gap-8 sm:gap-6 sm:justify-between"
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 8 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.45, delay: 0.08 },
            })}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-sync-label-tech text-[var(--text-muted)]">Live listeners</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] px-2.5 py-1 text-[0.6875rem] font-medium text-[var(--text-secondary)]">
            <span className="size-1.5 rounded-full bg-[var(--sync-signal)]" aria-hidden />
            Same song · 24h
          </span>
        </div>

        <div
          className="hidden shrink-0 gap-x-4 gap-y-2 sm:grid sm:grid-cols-3"
          aria-hidden
        >
          {cities.map((city) => (
            <span
              key={city}
              className="sync-landing-body text-[0.8125rem] text-[var(--text-muted)]"
            >
              {city}
            </span>
          ))}
        </div>

        <div className="shrink-0 border-t border-[var(--hairline)] pt-4">
          <p className="text-sync-label-tech mb-2 text-[var(--text-muted)]">Now spinning</p>
          <CityTicker reduced={reduceMotion} />
          <p className="sync-landing-body mt-3 max-w-[28ch] text-[0.8125rem]">
            When someone plays the same song within 24 hours, they appear in Matches.
          </p>
        </div>
      </motion.div>
    </div>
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
            className="flex items-center gap-5 text-[0.8125rem] font-medium text-[var(--text-secondary)]"
            aria-label="Primary"
          >
            <Link href={SPOTIFY_CONNECT} className="sync-cta-filled sync-cta-filled--broadcast">
              Connect
            </Link>
            <MenuTriggerButton />
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl sync-page-inset pb-28 pt-12 sm:pt-16 lg:pt-20">
        <section className="sync-hero-broadcast grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <motion.div
            className="sync-hero-broadcast__inner text-center lg:col-span-7 lg:pt-2 lg:text-left"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                })}
          >
            <h1 className="sync-landing-hero-title text-balance min-w-0">
              Meet listeners worldwide through the music you already play.
            </h1>
            <p className="sync-landing-hero-lead mx-auto mt-6 max-w-md text-pretty lg:mx-0">
              Connect Spotify and keep listening. We find people on your songs while you&apos;re
              away, and keep matches for three days.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 lg:items-start">
              <ConnectCta broadcast />
              <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem] leading-relaxed lg:text-left" />
            </div>
          </motion.div>

          <motion.div
            className="sync-hero-broadcast__inner lg:col-span-5"
            aria-hidden
          >
            <HeroSignalPanel reduceMotion={!!reduceMotion} />
          </motion.div>
        </section>

        <section className="sync-section-gap" aria-labelledby="key-benefits-heading">
          <h2 id="key-benefits-heading" className="sr-only">
            Core benefits
          </h2>
          <ul className="grid list-none gap-8 sm:grid-cols-2 sm:gap-12">
            {keyBenefits.map((item, i) => (
              <motion.li key={item.title} {...reveal(!!reduceMotion, i * 0.04)}>
                <p className="sync-landing-benefit-title text-balance">{item.title}</p>
                <p className="sync-landing-body mt-2 max-w-sm">{item.body}</p>
              </motion.li>
            ))}
          </ul>
        </section>

        <section
          id="features"
          className="sync-section-gap scroll-mt-24"
          aria-labelledby="features-heading"
        >
          <SectionHeader title="What you get" kicker="In the app" id="features-heading" />
          <p className="sync-landing-body mt-2 max-w-lg">
            Learn more about the music you love, and talk with people who love it too.
          </p>
          <ul className="mt-10 grid list-none gap-5 sm:grid-cols-2 sm:gap-6">
            {productFeatures.map((item, i) => (
              <motion.li
                key={item.title}
                className="sync-panel rounded-xl px-5 py-5"
                {...reveal(!!reduceMotion, i * 0.03)}
              >
                <h3 className="text-[0.9375rem] font-medium tracking-tight">{item.title}</h3>
                <p className="sync-landing-body mt-2">{item.body}</p>
              </motion.li>
            ))}
          </ul>
        </section>

        <section id="how" className="sync-section-gap scroll-mt-24" aria-labelledby="how-heading">
          <SectionHeader title="How it works" id="how-heading" />
          <p className="sync-landing-body mt-2 max-w-md">Three steps. Your music, your pace.</p>
          <ol className="mt-8 list-none border-t border-[var(--hairline)]">
            {steps.map((step, i) => (
              <IndexRow
                key={step.title}
                index={String(i + 1).padStart(2, "0")}
                title={step.title}
                body={step.body}
                reduceMotion={!!reduceMotion}
                delay={i * 0.05}
              />
            ))}
          </ol>
        </section>

        <section className="sync-section-gap" aria-labelledby="trust-heading">
          <div className="max-w-xl">
            <h2 id="trust-heading" className="sync-landing-section-title">
              Trust
            </h2>
            <ul className="mt-6 space-y-4">
              {trust.map((line) => (
                <li key={line} className="sync-landing-body text-pretty">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sync-section-gap" aria-labelledby="faq-heading">
          <SectionHeader title="FAQ" id="faq-heading" />
          <div className="mt-4 max-w-xl border-t border-[var(--hairline)]">
            {faqs.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </section>

        <section className="sync-section-gap border-t border-[var(--hairline)] pt-16 text-center lg:text-left">
          <h2 className="sync-landing-section-title">Start with a song</h2>
          <p className="sync-landing-body mx-auto mt-3 max-w-sm lg:mx-0">
            Connect Spotify and turn on matching.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
            <ConnectCta broadcast />
            <SpotifyConnectAgreement className="max-w-sm text-center text-[0.6875rem] lg:text-left" />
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
                    <a href="#features" className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      What you get
                    </a>
                  </li>
                  <li>
                    <a href="#how" className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      How it works
                    </a>
                  </li>
                  <li>
                    <a href="#faq-heading" className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-sync-label-tech mb-3 text-[var(--text-muted)]">Legal</p>
                <ul className="space-y-2 text-[0.8125rem]">
                  <li>
                    <Link href="/privacy" className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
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

function CityTicker({ reduced }: { reduced: boolean }) {
  return (
    <span className="relative block h-7 overflow-hidden font-[family-name:var(--font-display)] text-xl font-medium tracking-tight text-[var(--text-primary)]">
      {reduced ? (
        "Berlin"
      ) : (
        <motion.span
          className="absolute left-0 top-0"
          animate={{ y: ["0%", "-20%", "-40%", "-60%", "-80%", "0%"] }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        >
          {cities.map((city) => (
            <span key={city} className="block h-7 leading-7">
              {city}
            </span>
          ))}
        </motion.span>
      )}
    </span>
  );
}