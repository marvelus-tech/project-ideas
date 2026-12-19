"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useId, useState } from "react";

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
    a: "No. Listens are captured when you use the app with matching on. Suggestions appear when you open Matches later.",
  },
  {
    q: "What does Syncdify read from Spotify?",
    a: "Recent play data: track IDs, names, artists, and timestamps for matching in the last 24 hours. Standard Spotify login scopes only.",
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
}: {
  className?: string;
  label?: string;
}) {
  return (
    <Link href={SPOTIFY_CONNECT} className={cn("sync-cta-filled", className)}>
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

function FaqItem({ index, q, a }: { index: string; q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-[var(--hairline)]">
      <button
        type="button"
        className="flex w-full items-start gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="font-mono text-sync-label-tech mt-0.5 text-[var(--text-secondary)]">
          {index}
        </span>
        <span className="flex min-w-0 flex-1 items-center justify-between gap-4">
          <span className="text-sync-label-ui">{q}</span>
          <Plus
            className={cn(
              "size-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ease-out",
              open && "rotate-45",
            )}
            aria-hidden
          />
        </span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="pb-5 pl-[calc(3.5rem+1rem)] text-sm leading-relaxed text-[var(--text-secondary)] sm:pl-[calc(3.5rem+2rem)]"
      >
        {a}
      </div>
    </div>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  const featured = matchFeels.find((m) => m.featured)!;
  const secondary = matchFeels.filter((m) => !m.featured);

  return (
    <div className="relative min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-[var(--surface-void)]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 h-14 border-b border-[var(--hairline)] bg-[var(--surface-void)]/90">
        <div className="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-4 sync-page-inset">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-lg font-semibold lowercase tracking-tight focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
          >
            syncdify
          </Link>
          <nav
            className="flex items-center gap-4 text-sync-label-ui sm:gap-6"
            aria-label="Primary"
          >
            <a
              href="#how"
              className="sync-link-underline hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)] sm:inline"
            >
              How it works
            </a>
            <Link
              href="/privacy"
              className="sync-link-underline hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)] sm:inline"
            >
              Privacy
            </Link>
            <Link href={SPOTIFY_CONNECT} className="sync-cta-filled h-9 px-4 text-sm">
              Connect
            </Link>
          </nav>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto max-w-[90rem] sync-page-inset pb-24 pt-8 sm:pt-10 lg:pt-12"
      >
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <motion.div
            className="text-center lg:col-span-7 lg:text-left"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                })}
          >
            <p className="text-sm text-[var(--text-muted)]">24h mood window. Async matching.</p>
            <h1 className="text-display-lg mt-4 text-balance min-w-0">
              Someone across the world is on your wavelength.
            </h1>
            <p className="mx-auto mt-5 max-w-[38ch] text-pretty text-sync-body-lg text-[var(--text-secondary)] lg:mx-0">
              Right now, it&apos;s backed by what you both played in the last 24 hours, not a bio.
            </p>
            <div className="mt-8 flex justify-center lg:justify-start">
              <ConnectCta />
            </div>
          </motion.div>

          <motion.div
            className="relative lg:col-span-5"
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
          <div className="mt-8 grid gap-4 lg:grid-cols-12">
            <article className="border border-[var(--hairline)] p-6 lg:col-span-7 lg:p-8">
              <p className="text-sync-title">{featured.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {featured.detail}
              </p>
            </article>
            <div className="grid gap-4 lg:col-span-5">
              {secondary.map((item) => (
                <article
                  key={item.title}
                  className="border border-[var(--hairline)] p-5 sm:p-6"
                >
                  <p className="text-sync-title">{item.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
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
          <div className="mt-6 -mx-[max(1.25rem,env(safe-area-inset-left,0px))] flex gap-3 overflow-x-auto px-[max(1.25rem,env(safe-area-inset-left,0px))] pb-2 [scrollbar-width:thin] sm:mx-0 sm:px-0">
            {audiences.map((label) => (
              <span
                key={label}
                className="shrink-0 border border-[var(--hairline)] px-4 py-3 text-sm text-[var(--text-secondary)]"
              >
                {label}
              </span>
            ))}
          </div>
        </section>

        <section className="sync-section-gap" aria-labelledby="faq-heading">
          <SectionHeader title="FAQ" kicker="Help" id="faq-heading" />
          <div className="mt-6 max-w-[42rem]">
            {faqs.map((item, i) => (
              <FaqItem
                key={item.q}
                index={String(i + 1).padStart(2, "0")}
                q={item.q}
                a={item.a}
              />
            ))}
          </div>
        </section>

        <section className="sync-section-gap border-t border-[var(--hairline)] pt-12 text-center lg:text-left">
          <h2 className="text-display-md">Ready to find your overlap?</h2>
          <p className="mx-auto mt-3 max-w-md text-[var(--text-secondary)] lg:mx-0">
            The aux cord across time zones. Connect Spotify to start.
          </p>
          <motion.div
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
            {...reveal(!!reduceMotion)}
          >
            <ConnectCta className="w-full sm:w-auto" />
            <GhostCta className="w-full sm:w-auto" label="Connect Spotify" />
          </motion.div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-[var(--hairline)]">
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
              <p className="font-[family-name:var(--font-display)] text-lg lowercase">syncdify</p>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                © {new Date().getFullYear()} Syncdify. Not affiliated with Spotify.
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
                  </li>
                  <li>
                    <Link
                      href="/privacy"
                      className="sync-band-hover sync-link-underline block py-2 text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                    >
                      Privacy
                    </Link>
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