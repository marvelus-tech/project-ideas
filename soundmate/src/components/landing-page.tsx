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
    title: "Keeps matching while you\u2019re away",
    body: "Leave the app open in a tab or close it entirely. With matching on, Syncdify keeps checking Spotify so new listeners on your songs can still show up.",
  },
  {
    title: "Matches wait up to three days",
    body: "When you and someone else played the same track within 24 hours, that person stays on Matches for 72 hours. Connect when the moment feels right.",
  },
] as const;

const steps = [
  {
    title: "Connect and listen",
    body: "Link Spotify and play music the way you already do. We use your recent plays to find other listeners on the exact same songs.",
  },
  {
    title: "We keep matching while you\u2019re away",
    body: "Close Syncdify and carry on listening. We\u2019ll check Spotify about every five minutes to find new matches.",
  },
  {
    title: "Say hello on Matches",
    body: "See who played the same songs as you. Each match stays for up to three days, and you can chat once you both choose to connect.",
  },
] as const;

const productFeatures = [
  {
    title: "Liner notes on Now Playing",
    body: "Short facts about the track you are hearing, pulled from public sources. Easy context for a first message.",
  },
  {
    title: "Your last 24 hours",
    body: "A private recap on Home of what you played today, including what you kept coming back to.",
  },
  {
    title: "Optional listening feed",
    body: "After you connect with someone, you can choose to show each other the songs you played in the past day.",
  },
  {
    title: "Reactions and near misses",
    body: "React to songs your connections play. If you and another listener played the same song around the same time without getting matched, we\u2019ll let you know.",
  },
] as const;

const matchFeels = [
  {
    title: "Same song, different cities",
    detail: "You in Melbourne, them in Berlin\u2014same track within 24 hours is all it takes.",
    featured: true,
  },
  {
    title: "Morning and night",
    detail: "You played it at lunch; they discovered it after midnight. The match is the song, not the clock.",
    featured: false,
  },
  {
    title: "Room to reply",
    detail: "Each suggestion stays for up to three days, so you can connect after work, after the flight, or after the set.",
    featured: false,
  },
] as const;

const trust = [
  "You can show or hide your country on match cards in Settings. We never show your exact location. Matches are based on sharing a track, not a profile essay.",
  "Plays we store for matching are deleted about 24 hours after you listened. Match cards keep only the shared song for up to three days.",
  "You decide who to connect with, whether to share your recent plays, and when to disconnect.",
  "Music always opens in Spotify. We do not play or host songs inside Syncdify.",
] as const;

const audiences = [
  "Night-shift listeners",
  "Expats between time zones",
  "Festival aftermath",
  "Too niche for your local group chat",
] as const;

const faqs = [
  {
    q: "Do I need to keep Syncdify open?",
    a: "No. With matching on, we check Spotify while you use the site and on a background schedule. Matching happens when two people played the same song within 24 hours of each other. When you come back, Matches shows your matches from the past three days.",
  },
  {
    q: "Why do people stay on Matches for three days?",
    a: "We match when you played the same track within 24 hours of each other. That suggestion then stays visible for up to 72 hours so time zones and busy days do not make you miss a connection.",
  },
  {
    q: "What does Syncdify see on Spotify?",
    a: "Recent and currently playing tracks: title, artist, artwork, and when you played them. We only ask for the permissions needed to match; we never post on your behalf.",
  },
  {
    q: "Can people see my whole library?",
    a: "No. Connections only see your recent day of plays if you turn on sharing in Settings. Everyone else only sees match cards for songs you both played.",
  },
  {
    q: "What are liner notes and near-miss nudges?",
    a: "Liner notes are bite-sized facts about the song on Now Playing. Near-miss nudges appear when another listener played the same song within 30 minutes but is not on your match list yet\u2014you still choose whether to connect.",
  },
  {
    q: "Is Syncdify free?",
    a: "Matching, chat, liner notes, and the optional listening feed are free. Premium video listening is in limited testing for invited accounts.",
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
              Meet people around the world through the music you already play.
            </h1>
            <p className="mx-auto mt-5 max-w-[44ch] text-pretty text-sync-body-lg text-[var(--text-secondary)] lg:mx-0">
              Connect Spotify and keep listening. We&apos;ll find people who played the same songs as
              you, even when you&apos;re away, and keep your matches for three days.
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
                  When someone plays the same song within 24 hours of you, you&apos;ll see them in
                  Matches.
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="sync-section-gap" aria-labelledby="key-benefits-heading">
          <h2 id="key-benefits-heading" className="sr-only">
            Why Syncdify works for busy listeners
          </h2>
          <ul className="grid list-none gap-px border border-[var(--hairline)] bg-[var(--hairline)] lg:grid-cols-2">
            {keyBenefits.map((item, i) => (
              <motion.li
                key={item.title}
                className="bg-[var(--surface-void)] p-6 sm:p-8"
                {...reveal(!!reduceMotion, i * 0.05)}
              >
                <span className="font-mono text-sync-label-tech text-[var(--text-secondary)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-display-md mt-3 text-balance">{item.title}</h3>
                <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </motion.li>
            ))}
          </ul>
        </section>

        <section id="features" className="sync-section-gap scroll-mt-20" aria-labelledby="features-heading">
          <SectionHeader title="What you get" kicker="Inside the app" id="features-heading" />
          <p className="mt-4 max-w-[44ch] text-[var(--text-secondary)]">
            Learn more about the music you love, and start conversations with people who love it too.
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
          <p className="mt-4 max-w-[40ch] text-[var(--text-secondary)]">
            Three steps. Real listening, real people, no pressure to perform.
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
              <p className="text-sync-label-tech text-[var(--text-muted)]">For example</p>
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
          <h2 className="text-display-md">Ready to meet someone through a song?</h2>
          <p className="mx-auto mt-3 max-w-md text-[var(--text-secondary)] lg:mx-0">
            Connect Spotify and turn on matching. Your next listener might already be out there.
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