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

const steps = [
  {
    title: "Listen",
    body: "We read your recent Spotify plays in a 24-hour window. No performance, just what you actually played.",
  },
  {
    title: "Match in the background",
    body: "Close the app. Keep living. Matches wait for you when you open Syncdify again.",
  },
  {
    title: "Open Matches",
    body: "When you return, see who shared your mood. Start from the same tracks, then choose to connect.",
  },
] as const;

const matchFeels = [
  {
    title: "Same song, same hour",
    detail: "Different city, same title on repeat.",
    featured: true,
  },
  {
    title: "Same artist spiral",
    detail: "Different playlists, same obsession.",
    featured: false,
  },
  {
    title: "Same late-night genre",
    detail: "No label required. Just overlap.",
    featured: false,
  },
] as const;

const trust = [
  "No exact location shown. Only worldwide mood overlap.",
  "You control when you reconnect or decline.",
  "Delete your data anytime in Settings.",
  "Powered by Spotify. We never play music in-app.",
] as const;

const audiences = [
  "Night-shift listeners",
  "Expats between time zones",
  "Festival aftermath",
  "Too niche for your local group chat",
] as const;

const faqs = [
  {
    q: "Do I need to stay online to match?",
    a: "No. With matching on, we capture listens while you use the app and, when server cron is enabled, about every five minutes in the background. Suggestions appear when you open Matches later.",
  },
  {
    q: "What does Syncdify read from Spotify?",
    a: "Recent play data: track IDs, names, artists, album art URLs, and timestamps for matching in the last 24 hours. We request currently-playing and recently-played scopes only.",
  },
  {
    q: "Is Syncdify free?",
    a: "Core matching and chat are free. Optional Premium adds video listening features for testers on an allowlist today.",
  },
] as const;

const reveal = (reduceMotion: boolean, delay = 0) =>
  reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-48px" },
        transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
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

function GhostCta({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  return (
    <Link href={SPOTIFY_CONNECT} className={cn("sync-cta-ghost", className)}>
      <span>{label}</span>
      <span aria-hidden>→</span>
    </Link>
  );
}

function SectionHeader({
  title,
  kicker,
  id,
}: {
  title: string;
  kicker: string;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
      <h2 id={id} className="text-display-md text-balance min-w-0">
        {title}
      </h2>
      <p className="text-sync-label-tech shrink-0 text-[var(--text-muted)]">{kicker}</p>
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
      className="grid gap-4 border-b border-[var(--hairline)] py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-8 sm:py-[1.25rem]"
      {...reveal(reduceMotion, delay)}
    >
      <span className="font-mono text-sync-label-tech text-[var(--text-secondary)]">
        {index}
      </span>
      <div className="min-w-0">
        <h3 className="text-sync-title">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
      </div>
    </motion.li>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="sync-faq group">
      <summary className="text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]">
        <span className="text-sync-label-ui min-w-0 flex-1">{q}</span>
        <span className="sync-faq-icon" aria-hidden />
      </summary>
      <p className="sync-faq-body max-w-[38ch] text-pretty">{a}</p>
    </details>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  const featured = matchFeels.find((m) => m.featured)!;
  const secondary = matchFeels.filter((m) => !m.featured);

  return (
    <div className="relative min-h-dvh">
      <FullscreenMenuOverlay />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-[var(--surface-void)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 h-14 border-b border-[var(--hairline)] bg-[var(--surface-void)]/90">
        <div className="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-4 sync-page-inset">
          <Link href="/" className="sync-brand-link shrink-0">
            <SyncdifyWordmark variant="nav" />
          </Link>
          <nav
            className="flex items-center gap-4 text-sync-label-ui sm:gap-5"
            aria-label="Primary"
          >
            <Link
              href={SPOTIFY_CONNECT}
              className="sync-cta-filled sync-cta-filled--broadcast h-9 px-4 text-sm"
            >
              Connect
            </Link>
            <MenuTriggerButton />
          </nav>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto max-w-[90rem] sync-page-inset pb-24 pt-8 sm:pt-10 lg:pt-12"
      >
        <section className="sync-hero-broadcast grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <motion.div
            className="sync-hero-broadcast__inner text-center lg:col-span-7 lg:text-left"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                })}
          >
            <div className="flex justify-center lg:justify-start">
              <Link href="/" className="sync-brand-link mb-5 inline-flex">
                <SyncdifyWordmark variant="hero" />
              </Link>
            </div>
            <p className="sync-signal-pill mx-auto w-fit lg:mx-0">
              <span className="sync-signal-pill__dot" aria-hidden />
              24h mood window · async matching
            </p>
            <h1 className="text-display-lg mt-5 text-balance min-w-0">
              Someone across the world is on your wavelength.
            </h1>
            <p className="mx-auto mt-5 max-w-[38ch] text-pretty text-sync-body-lg text-[var(--text-secondary)] lg:mx-0">
              Right now, it&apos;s backed by what you both played in the last 24 hours, not a bio.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
              <ConnectCta broadcast />
              <SpotifyConnectAgreement className="max-w-[38ch] text-center lg:text-left" />
            </div>
          </motion.div>

          <motion.div
            className="sync-hero-broadcast__inner relative lg:col-span-5"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: {
                    duration: 0.45,
                    delay: 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  },
                })}
          >
            <div
              className="relative flex min-h-[17.5rem] flex-col justify-between border border-[var(--hairline)] p-5 sm:min-h-[20rem] sm:p-6"
              aria-hidden
            >
              <span className="font-mono text-sync-label-tech text-[var(--text-muted)]">01</span>
              <div className="mt-auto space-y-3">
                <p className="text-sync-label-tech text-[var(--text-muted)]">Active cities</p>
                <CityTicker reduced={!!reduceMotion} />
                <p className="text-sm text-[var(--text-secondary)]">
                  Butterchurn atmosphere behind this frame. Real overlap shows up in Matches.
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        <section id="how" className="sync-section-gap scroll-mt-20">
          <SectionHeader title="How it works" kicker="03 steps" />
          <p className="mt-4 max-w-[38ch] text-[var(--text-secondary)]">
            Three steps. No live room. No performance pressure.
          </p>
          <ol className="mt-6 list-none">
            {steps.map((step, i) => (
              <IndexRow
                key={step.title}
                index={String(i + 1).padStart(2, "0")}
                title={step.title}
                body={step.body}
                reduceMotion={!!reduceMotion}
                delay={i * 0.06}
              />
            ))}
          </ol>
        </section>

        <section className="sync-section-gap" aria-labelledby="match-feels-heading">
          <SectionHeader title="What a match feels like" kicker="Overlap" id="match-feels-heading" />
          <div className="sync-match-strip mt-8">
            <article className="sync-match-featured py-8 pl-5 sm:py-10 sm:pl-8">
              <p className="text-sync-label-tech text-[var(--text-muted)]">Strongest signal</p>
              <p className="text-display-md mt-3 text-balance">{featured.title}</p>
              <p className="mt-4 max-w-[38ch] text-pretty text-sm leading-relaxed text-[var(--text-secondary)]">
                {featured.detail}
              </p>
            </article>
            <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]">
              {secondary.map((item, i) => (
                <article
                  key={item.title}
                  className={cn(
                    "py-6 pl-5 sm:py-8 sm:pl-8",
                    i === 0 && "border-b border-[var(--hairline)] sm:border-b-0",
                  )}
                >
                  <p className="text-sync-title">{item.title}</p>
                  <p className="mt-2 max-w-[32ch] text-pretty text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sync-section-gap" aria-labelledby="trust-heading">
          <div className="border-l-2 border-[var(--sync-core)] pl-6 sm:pl-8">
            <h2 id="trust-heading" className="text-display-md">
              Trust and boundaries
            </h2>
            <ul className="mt-6 max-w-[42rem] space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {trust.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sync-section-gap" aria-labelledby="audience-heading">
          <SectionHeader title="Who it&apos;s for" kicker="Listeners" id="audience-heading" />
          <div
            className="sync-audience-scroll mt-6 -mx-[max(1.25rem,env(safe-area-inset-left,0px))] flex gap-2.5 overflow-x-auto px-[max(1.25rem,env(safe-area-inset-left,0px))] pb-2 [scrollbar-width:thin] sm:mx-0 sm:gap-3 sm:px-0"
            role="list"
            aria-label="Listener profiles"
          >
            {audiences.map((label) => (
              <span
                key={label}
                role="listitem"
                className="sync-audience-chip text-sync-label-ui shrink-0 rounded-sm px-4 py-3"
              >
                {label}
              </span>
            ))}
          </div>
        </section>

        <section className="sync-section-gap" aria-labelledby="faq-heading">
          <SectionHeader title="FAQ" kicker="Help" id="faq-heading" />
          <div className="mt-6 max-w-[42rem] border-t border-[var(--hairline)]">
            {faqs.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </section>

        <section className="sync-section-gap border-t border-[var(--hairline)] pt-12 text-center lg:text-left">
          <h2 className="text-display-md">Ready to find your overlap?</h2>
          <p className="mx-auto mt-3 max-w-md text-[var(--text-secondary)] lg:mx-0">
            The aux cord across time zones. Connect Spotify to start.
          </p>
          <div className="mt-10 -mx-[max(1.25rem,env(safe-area-inset-left,0px))] sm:mx-0">
            <Link
              href={SPOTIFY_CONNECT}
              className="sync-band-hover sync-link-underline flex flex-wrap items-center justify-between gap-3 px-[max(1.25rem,env(safe-area-inset-left,0px))] py-6 text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)] sm:px-0"
            >
              <span className="text-display-md lowercase">connect spotify</span>
              <span className="text-sync-label-tech text-[var(--text-muted)]">24h window →</span>
            </Link>
          </div>
          <motion.div
            className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
            {...reveal(!!reduceMotion)}
          >
            <ConnectCta className="w-full sm:w-auto" />
            <GhostCta className="w-full sm:w-auto" label="Connect Spotify" />
          </motion.div>
          <SpotifyConnectAgreement className="mx-auto mt-4 max-w-md text-center lg:mx-0 lg:text-left" />
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-[var(--hairline)]">
        <SocialConnectRail />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center select-none"
          aria-hidden
        >
          <span className="text-display-xl translate-y-[28%] bg-clip-text font-[family-name:var(--font-display)] lowercase text-transparent [background-image:var(--gradient-wordmark)]">
            syncdify
          </span>
        </div>

        <div className="relative mx-auto max-w-[90rem] sync-page-inset pb-28 pt-10 sm:pb-32">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Link href="/" className="sync-brand-link inline-flex">
                <SyncdifyWordmark variant="nav" />
              </Link>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                © {new Date().getFullYear()} MarvelUs Intel LLC · Syncdify
              </p>
              <SpotifyPoweredFooter className="mt-3" />
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Not affiliated with Spotify.
              </p>
            </div>
            <div className="grid gap-8 sm:col-span-1 sm:col-start-2 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
              <div>
                <p className="text-sync-label-tech mb-4 text-[var(--text-muted)]">Explore</p>
                <ul className="space-y-0 text-sync-label-ui">
                  <li>
                    <a
                      href="#how"
                      className="sync-link-underline block py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq-heading"
                      className="sync-link-underline block py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-sync-label-tech mb-4 text-[var(--text-muted)]">Connect</p>
                <ul className="space-y-0 text-sync-label-ui">
                  <li>
                    <Link
                      href={SPOTIFY_CONNECT}
                      className="sync-link-underline block py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      Connect Spotify
                    </Link>
                    <p className="pb-2 text-xs leading-relaxed text-[var(--text-muted)]">
                      By connecting you agree to our Terms and Privacy Policy.
                    </p>
                  </li>
                  <li>
                    <Link
                      href="/privacy"
                      className="sync-band-hover sync-link-underline block py-2 text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="sync-link-underline block py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      Terms
                    </Link>
                  </li>
                  <li>
                    <FeedbackLink
                      className="block py-2 text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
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
    <span className="relative inline-block h-6 w-full max-w-[12rem] overflow-hidden font-mono text-lg font-medium text-[var(--text-primary)]">
      {reduced ? (
        "Tokyo"
      ) : (
        <motion.span
          className="absolute left-0 top-0"
          animate={{ y: ["0%", "-20%", "-40%", "-60%", "-80%", "0%"] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        >
          {cities.map((city) => (
            <span key={city} className="block h-6 leading-6">
              {city}
            </span>
          ))}
        </motion.span>
      )}
    </span>
  );
}