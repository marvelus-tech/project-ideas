"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, Clock, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  FullscreenMenuOverlay,
  MenuTriggerButton,
} from "@/components/fullscreen-menu-overlay";
import { FeedbackLink } from "@/components/feedback/feedback-link";
import { ExampleBadge } from "@/components/overlap/example-badge";
import { ExampleMatchHeroCard } from "@/components/overlap/example-match-hero-card";
import {
  MiniWaveform,
  OverlapWaveform,
} from "@/components/overlap/overlap-waveform";
import { SyncSurface } from "@/components/overlap/sync-surface";
import { SocialConnectRail } from "@/components/social-connect-rail";
import {
  SpotifyConnectAgreement,
  SpotifyPoweredFooter,
} from "@/components/spotify/spotify-ui";
import { SyncdifyWordmark } from "@/components/syncdify-wordmark";
import {
  EXAMPLE_TRACK_ART,
  exampleHeroMatch,
  exampleMatches,
} from "@/lib/example-fixtures";

const SPOTIFY_CONNECT = "/api/auth/spotify";

const heroTrust = [
  {
    label: "Async by design",
    detail: "Close the app. Matches wait when you return.",
    icon: Clock,
  },
  {
    label: "You control sharing",
    detail: "Last-24h feed is opt-in per connection.",
    icon: Shield,
  },
  {
    label: "Built on what you play",
    detail: "Overlap from real Spotify plays, not a live room.",
    icon: BarChart3,
  },
] as const;

const steps = [
  {
    title: "Listen",
    body: "We read your recent Spotify plays from the last day. No performance, just what you actually played.",
    visual: "mini" as const,
  },
  {
    title: "Match in the background",
    body: "Close the app. Keep living. Matches wait for you when you open Syncdify again.",
    visual: "mini-alt" as const,
  },
  {
    title: "Open Matches",
    body: "When you return, see who shared your mood. Start from the same tracks, then choose to connect.",
    visual: "overlap" as const,
  },
] as const;

const exampleMatchCards: {
  title: string;
  detail: string;
  art: string;
  trackTitle: string;
  artist: string;
}[] = [
  {
    title: "Same song, same hour",
    detail: "Different city, same title on repeat.",
    art: exampleHeroMatch.track.art,
    trackTitle: exampleHeroMatch.track.title,
    artist: exampleHeroMatch.track.artist,
  },
  {
    title: "Same artist spiral",
    detail: "Different playlists, same obsession.",
    art: exampleMatches[1]!.track.art ?? EXAMPLE_TRACK_ART.papersun,
    trackTitle: exampleMatches[1]!.track.name,
    artist: exampleMatches[1]!.track.artist,
  },
  {
    title: "Same late-night genre",
    detail: "No label required. Just overlap.",
    art: exampleMatches[0]!.track.art ?? EXAMPLE_TRACK_ART.midnight,
    trackTitle: exampleMatches[0]!.track.name,
    artist: exampleMatches[0]!.track.artist,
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
        broadcast && "sync-cta-filled--signal",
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
  kicker: string;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
      <h2 id={id} className="text-display-md text-balance min-w-0">
        {title}
      </h2>
      <p className="text-sync-meta shrink-0">{kicker}</p>
    </div>
  );
}

function StepCard({
  title,
  body,
  visual,
  reduceMotion,
  delay,
}: {
  title: string;
  body: string;
  visual: (typeof steps)[number]["visual"];
  reduceMotion: boolean;
  delay: number;
}) {
  return (
    <motion.li {...reveal(reduceMotion, delay)} className="list-none">
      <SyncSurface className="flex h-full flex-col p-5 sm:p-6">
        <div className="mb-4 flex min-h-[5.5rem] items-center justify-center rounded-[14px] bg-[color-mix(in_oklch,black_40%,transparent)] px-3 py-4 shadow-[inset_0_0_0_1px_var(--hairline)]">
          {visual === "overlap" ? (
            <OverlapWaveform compact height={72} width={320} className="w-full max-w-[18rem]" />
          ) : (
            <MiniWaveform
              className="mx-auto"
              color={visual === "mini-alt" ? "#E8E4D6" : "#B4FA4B"}
            />
          )}
        </div>
        <h3 className="text-sync-title">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
      </SyncSurface>
    </motion.li>
  );
}

function ExampleMatchCard({
  title,
  detail,
  art,
  trackTitle,
  artist,
  reduceMotion,
  delay,
}: {
  title: string;
  detail: string;
  art: string;
  trackTitle: string;
  artist: string;
  reduceMotion: boolean;
  delay: number;
}) {
  return (
    <motion.article {...reveal(reduceMotion, delay)}>
      <SyncSurface className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <ExampleBadge className="shrink-0 whitespace-nowrap normal-case tracking-wide" />
          <div
            className="h-8 w-16 rounded-md bg-[color-mix(in_oklch,black_35%,transparent)] shadow-[inset_0_0_0_1px_var(--hairline)]"
            aria-hidden
          />
        </div>
        <div className="relative mx-auto mt-4 aspect-square w-full max-w-[11rem]">
          <Image
            src={art}
            alt=""
            fill
            sizes="(max-width: 640px) 40vw, 11rem"
            className="rounded-lg object-cover shadow-[0_18px_40px_-14px_rgba(0,0,0,0.8),0_0_0_1px_color-mix(in_oklch,white_8%,transparent)]"
          />
        </div>
        <h3 className="text-sync-title mt-5">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{detail}</p>
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          {trackTitle}
          <span aria-hidden> · </span>
          {artist}
        </p>
      </SyncSurface>
    </motion.article>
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

  return (
    <div className="relative min-h-dvh">
      <FullscreenMenuOverlay />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-[var(--surface-void)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 h-14 border-b border-[color-mix(in_oklch,var(--cream)_8%,transparent)] bg-[color-mix(in_oklch,var(--surface-void)_72%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-4 sync-page-inset">
          <Link href="/" className="sync-brand-link shrink-0">
            <SyncdifyWordmark variant="nav" />
          </Link>
          <nav
            className="flex items-center gap-3 text-sync-label-ui sm:gap-4"
            aria-label="Primary"
          >
            <div className="hidden items-center gap-5 md:flex">
              <a
                href="#how"
                className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
              >
                How it works
              </a>
              <a
                href="#faq-heading"
                className="sync-link-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
              >
                FAQ
              </a>
              <Link href={SPOTIFY_CONNECT} className="sync-cta-ghost h-9 px-4 text-sm">
                <span>Connect Spotify</span>
              </Link>
            </div>
            <MenuTriggerButton />
          </nav>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto max-w-[90rem] sync-page-inset pb-24 pt-8 sm:pt-10 lg:pt-12"
      >
        <section className="sync-hero-broadcast">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-6 xl:gap-8">
            <motion.div
              className="sync-hero-broadcast__inner order-1 text-center lg:text-left"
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
                Someone across the world is on{" "}
                <span className="bg-clip-text text-transparent [background-image:var(--gradient-wordmark)]">
                  your wavelength
                </span>
                .
              </h1>
              <p className="mx-auto mt-5 max-w-[38ch] text-pretty text-sync-body-lg text-[var(--text-secondary)] lg:mx-0">
                Async mood matching from your recent Spotify plays. No live room — just overlap when
                you come back.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
                <ConnectCta broadcast />
                <SpotifyConnectAgreement className="max-w-[38ch] text-center lg:text-left" />
                <p className="text-sync-meta text-[var(--text-muted)]">Free · No live rooms</p>
              </div>
            </motion.div>

            <motion.div
              className="sync-hero-broadcast__inner order-2 flex justify-center lg:order-2 lg:justify-end"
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
              <ExampleMatchHeroCard />
            </motion.div>

            <motion.ul
              className="order-3 grid list-none gap-3 sm:grid-cols-3 lg:order-3 lg:col-span-2"
              role="list"
              aria-label="Why Syncdify"
              {...reveal(!!reduceMotion, 0.08)}
            >
              {heroTrust.map(({ label, detail, icon: Icon }) => (
                <li
                  key={label}
                  className="flex items-start gap-3 rounded-[14px] border border-[var(--hairline)] bg-[color-mix(in_oklch,var(--surface-panel)_60%,transparent)] px-3 py-3 sm:px-4"
                >
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--sync-signal)_18%,transparent)] text-[var(--sync-signal)]"
                    aria-hidden
                  >
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 text-left">
                    <span className="text-sync-label-ui block text-sm text-[var(--text-primary)]">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-[var(--text-muted)]">
                      {detail}
                    </span>
                  </div>
                </li>
              ))}
            </motion.ul>
          </div>
        </section>

        <section id="how" className="sync-section-gap scroll-mt-20">
          <SectionHeader title="How it works" kicker="Three steps" />
          <p className="mt-4 max-w-[38ch] text-[var(--text-secondary)]">
            Three steps. No live room. No performance pressure.
          </p>
          <ol className="mt-8 grid list-none gap-4 md:grid-cols-3">
            {steps.map((step, i) => (
              <StepCard
                key={step.title}
                title={step.title}
                body={step.body}
                visual={step.visual}
                reduceMotion={!!reduceMotion}
                delay={i * 0.06}
              />
            ))}
          </ol>
        </section>

        <section className="sync-section-gap" aria-labelledby="match-feels-heading">
          <SectionHeader title="What a match feels like" kicker="Overlap" id="match-feels-heading" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {exampleMatchCards.map((card, i) => (
              <ExampleMatchCard
                key={card.title}
                title={card.title}
                detail={card.detail}
                art={card.art}
                trackTitle={card.trackTitle}
                artist={card.artist}
                reduceMotion={!!reduceMotion}
                delay={i * 0.06}
              />
            ))}
          </div>
        </section>

        <section
          className="sync-section-gap sync-panel-raised p-6 sm:p-8"
          aria-labelledby="trust-heading"
        >
          <h2 id="trust-heading" className="text-display-md">
            Trust and boundaries
          </h2>
          <ul className="mt-6 max-w-[42rem] space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {trust.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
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
                className="sync-audience-chip text-sync-label-ui shrink-0 rounded-full px-4 py-2.5"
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
          <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
            <ConnectCta className="w-full sm:w-auto" broadcast />
            <SpotifyConnectAgreement className="max-w-md text-center lg:text-left" />
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-[var(--hairline)]">
        <SocialConnectRail />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center select-none"
          aria-hidden
        >
          <span className="text-display-xl translate-y-[18%] bg-clip-text font-[family-name:var(--font-display)] lowercase text-transparent [background-image:var(--gradient-wordmark)]">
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