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
    body: "We capture what you play on Spotify in a rolling 24-hour window. Stored plays drop off 24 hours after each play time. No performance, just real listening.",
  },
  {
    title: "Match in the background",
    body: "Close the app and keep living. With matching on, we sync about every five minutes in the background (and in open tabs) so overlap still counts.",
  },
  {
    title: "Open Matches",
    body: "Same track within 24 hours creates a suggestion. You have up to 72 hours from that moment to connect, sorted by how recent the overlap was.",
  },
] as const;

const productFeatures = [
  {
    title: "Live liner notes",
    body: "Context on what you are playing from public sources (MusicBrainz and Wikipedia). Conversation fuel, not a feed.",
  },
  {
    title: "Personal 24h recap",
    body: "On Home, a private card summarizes replays, era span, and pulse from your last day of listening.",
  },
  {
    title: "Connection listening feed",
    body: "After you both connect, optionally share your past 24 hours of plays with each other. Off until you opt in under Settings.",
  },
  {
    title: "Reactions and near misses",
    body: "React to tracks on a shared feed. Near-miss nudges surface when someone hit the same song within 30 minutes.",
  },
] as const;

const matchFeels = [
  {
    title: "Same track, same day",
    detail: "Different time zones, same song within 24 hours.",
    featured: true,
  },
  {
    title: "Hours apart",
    detail: "You played it earlier; they caught up later. Matching is the exact track, not the minute.",
    featured: false,
  },
  {
    title: "Almost together",
    detail: "Same track within 30 minutes surfaces a near-miss nudge on Matches.",
    featured: false,
  },
] as const;

const trust = [
  "No exact location shown. Only worldwide overlap on shared tracks.",
  "Listening data we store for matching is removed 24 hours after each play. Match cards keep only the shared song details for up to 72 hours.",
  "You control matching, connection feed sharing, reconnect, or decline.",
  "Delete your data anytime in Settings. Powered by Spotify; we never play music in-app.",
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
    a: "No. With matching on, we read Spotify while you have a tab open and about every five minutes in the background. When you return, we import recent plays and show suggestions on Matches.",
  },
  {
    q: "How does the 24-hour match window relate to 72 hours?",
    a: "We match when you and another listener played the same track within a rolling 24-hour window. That suggestion stays on Matches for up to 72 hours from the overlap, grouped as last 24 hours, the previous 24 hours, and earlier (up to 72 hours total).",
  },
  {
    q: "What does Syncdify read from Spotify?",
    a: "Track IDs, names, artists, album art URLs, play timestamps, and whether a track was playing when polled. We use user-read-currently-playing and user-read-recently-played scopes only.",
  },
  {
    q: "Can connections see everything I play?",
    a: "Only if you turn on Share my last 24 hours with my connections in Settings. Mutual connections see the past 24 hours of captured plays, not your full Spotify history.",
  },
  {
    q: "What are liner notes and near misses?",
    a: "Liner notes are short public facts about the track on Now Playing. Near misses are anonymous nudges when someone else played the same track within 30 minutes; you both still choose to connect.",
  },
  {
    q: "Is Syncdify free?",
    a: "Core matching, chat, liner notes, and the connection feed are free. Optional Premium adds video listening features for testers on an allowlist today.",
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
              <Link href="/" className="sync-brand-link mb-4 inline-flex sm:mb-5">
                <SyncdifyWordmark variant="hero" />
              </Link>
            </div>
            <h1 className="text-display-lg mt-0 text-balance min-w-0">
              Someone across the world is on your wavelength.
            </h1>
            <p className="mx-auto mt-5 max-w-[42ch] text-pretty text-sync-body-lg text-[var(--text-secondary)] lg:mx-0">
              Connect Spotify. We match on the same track within 24 hours, keep suggestions for 72
              hours, and sync listening in the background while you are away.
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

        <section id="features" className="sync-section-gap scroll-mt-20" aria-labelledby="features-heading">
          <SectionHeader title="What you get" kicker="Inside the app" id="features-heading" />
          <p className="mt-4 max-w-[42ch] text-[var(--text-secondary)]">
            Overlap without a live room or a public feed: liner notes, recap, chat, and more.
          </p>
          <ul className="mt-6 grid list-none gap-px border border-[var(--hairline)] bg-[var(--hairline)] sm:grid-cols-2">
            {productFeatures.map((item, i) => (
              <motion.li
                key={item.title}
                className="bg-[var(--surface-void)] p-5 sm:p-6"
                {...reveal(!!reduceMotion, i * 0.04)}
              >
                <h3 className="text-sync-title">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </motion.li>
            ))}
          </ul>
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
              <span className="text-sync-label-tech text-[var(--text-muted)]">
                72 hours to connect →
              </span>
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
                      href="#features"
                      className="sync-link-underline block py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      What you get
                    </a>
                  </li>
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