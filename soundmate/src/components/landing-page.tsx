"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Globe2, Radio, Shield } from "lucide-react";

const SPOTIFY_CONNECT = "/api/auth/spotify";

const cities = ["Tokyo", "Berlin", "Melbourne", "São Paulo", "Lagos"];

const steps = [
  {
    title: "Listen",
    body: "We read your recent Spotify plays in a 24-hour window. No performance, just what you actually played.",
  },
  {
    title: "Match in the background",
    body: "Close the app and keep living. Matching keeps working while you are offline.",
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
  },
  {
    title: "Same artist spiral",
    detail: "Different playlists, same obsession.",
  },
  {
    title: "Same late-night genre",
    detail: "No label required. Just overlap.",
  },
] as const;

const trust = [
  "Music-only matching. No dating mechanics.",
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
    q: "Is this a dating app?",
    a: "No. Syncdify is music-only mutual opt-in chat after a shared listening overlap. No feed, no romance framing.",
  },
  {
    q: "Is Syncdify free?",
    a: "Core matching and chat are free. Optional Premium adds video listening features for testers on an allowlist today.",
  },
] as const;

const fadeUp = (reduceMotion: boolean, delay = 0) =>
  reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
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
    <Link
      href={SPOTIFY_CONNECT}
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-12 min-w-[12.5rem] rounded-full bg-[var(--brand)] px-8 text-base font-semibold text-[oklch(0.16_0.02_145)] shadow-[0_0_0_1px_oklch(1_0_0/8%)] hover:bg-[color-mix(in_oklch,var(--brand),white_12%)] focus-visible:ring-[var(--brand)]/40",
        className,
      )}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>

      <motion.header
        className="sticky top-0 z-20 border-b border-white/[0.06] bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60"
        {...fadeUp(!!reduceMotion)}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="font-heading text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand)]"
          >
            Syncdify
          </Link>
          <nav
            className="flex items-center gap-2 text-sm sm:gap-4"
            aria-label="Primary"
          >
            <a
              href="#how"
              className="hidden rounded-md px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] sm:inline"
            >
              How it works
            </a>
            <Link
              href="/privacy"
              className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
            >
              Privacy
            </Link>
            <Link
              href={SPOTIFY_CONNECT}
              className={cn(
                buttonVariants({ size: "sm" }),
                "h-9 rounded-full bg-[var(--brand)] px-4 font-semibold text-[oklch(0.16_0.02_145)] hover:bg-[color-mix(in_oklch,var(--brand),white_12%)]",
              )}
            >
              Connect
            </Link>
          </nav>
        </div>
      </motion.header>

      <main id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <section className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <motion.div className="text-center lg:text-left" {...fadeUp(!!reduceMotion, 0.04)}>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-muted-foreground">
              <Globe2 className="size-4 text-[var(--brand)]" aria-hidden />
              Worldwide, 24 hour mood window
            </p>

            <h1 className="font-heading mt-6 text-balance text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.25rem]">
              Someone across the world is on your wavelength.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground lg:mx-0">
              Right now, it&apos;s backed by what you both played in the last 24
              hours, not a bio.
            </p>

            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:items-start lg:justify-start">
              <ConnectCta />
              <p className="max-w-xs text-sm text-muted-foreground sm:text-left">
                See who&apos;s on your wavelength from the last 24 hours.
              </p>
            </div>
          </motion.div>

          <motion.div
            className="landing-hero-panel relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 ring-1 ring-white/5"
            {...fadeUp(!!reduceMotion, 0.12)}
          >
            <div
              className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[var(--brand)]/20 blur-3xl"
              aria-hidden
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Radio className="size-4 text-[var(--brand)]" aria-hidden />
                Overlap detected
              </span>
              <CityTicker reduced={!!reduceMotion} />
            </div>
            <p className="mt-5 font-heading text-lg font-medium">
              Shared listening mood
            </p>
            <div className="mt-4 flex h-24 items-end gap-1" role="img" aria-label="Animated waveform of listening overlap">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="flex-1 rounded-sm bg-[var(--brand)]/50"
                  animate={
                    reduceMotion
                      ? { height: "55%" }
                      : { height: ["35%", "92%", "40%"], opacity: [0.45, 0.95, 0.5] }
                  }
                  transition={{
                    duration: 1.8,
                    repeat: reduceMotion ? 0 : Infinity,
                    delay: i * 0.05,
                    ease: "easeInOut",
                  }}
                  style={{ height: reduceMotion ? "55%" : "35%" }}
                />
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Close the app. Keep living. Matches wait for you when you open
              Syncdify again.
            </p>
          </motion.div>
        </section>

        <section id="how" className="mt-24 scroll-mt-24 sm:mt-28">
          <h2 className="font-heading text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            How it works
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-muted-foreground">
            Three steps. No live room. No performance pressure.
          </p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                className="glass-panel rounded-2xl p-6"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-24px" }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
              >
                <span className="text-sm font-medium text-[var(--brand)]">
                  Step {i + 1}
                </span>
                <h3 className="font-heading mt-2 text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </motion.li>
            ))}
          </ol>
        </section>

        <section className="mt-24 sm:mt-28" aria-labelledby="match-feels-heading">
          <h2
            id="match-feels-heading"
            className="font-heading text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            What a match feels like
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {matchFeels.map((item) => (
              <li
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-5 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                <p className="font-medium">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="mt-24 sm:mt-28"
          aria-labelledby="trust-heading"
        >
          <div className="glass-panel rounded-3xl p-8 sm:p-10">
            <h2
              id="trust-heading"
              className="font-heading flex items-center justify-center gap-2 text-center text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              <Shield className="size-6 text-[var(--brand)]" aria-hidden />
              Trust and boundaries
            </h2>
            <p className="mx-auto mt-3 max-w-md text-center text-sm text-muted-foreground">
              A dating-free zone. Music overlap only.
            </p>
            <ul className="mx-auto mt-8 max-w-xl space-y-3 text-sm leading-relaxed text-muted-foreground">
              {trust.map((line) => (
                <li key={line} className="flex gap-3">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--brand)]"
                    aria-hidden
                  />
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center">
              <Link
                href="/privacy"
                className="text-sm font-medium text-[var(--brand)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand)]"
              >
                Read the privacy policy
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-24 sm:mt-28" aria-labelledby="audience-heading">
          <h2
            id="audience-heading"
            className="font-heading text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Who it&apos;s for
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {audiences.map((label) => (
              <span
                key={label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-center text-sm text-muted-foreground"
              >
                {label}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-24 sm:mt-28" aria-labelledby="faq-heading">
          <h2
            id="faq-heading"
            className="font-heading text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            FAQ
          </h2>
          <dl className="mx-auto mt-10 max-w-2xl space-y-8">
            {faqs.map((item) => (
              <div key={item.q}>
                <dt className="font-medium">{item.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-24 rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center sm:mt-28 sm:px-10">
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Ready to find your overlap?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            The aux cord across time zones. Connect Spotify to start.
          </p>
          <motion.div
            className="mt-8 flex justify-center"
            initial={reduceMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <ConnectCta className="w-full sm:w-auto" />
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-5 text-center text-sm text-muted-foreground sm:px-8">
          <p>
            © {new Date().getFullYear()} Syncdify ·{" "}
            <a
              href="https://syncdify.net"
              className="underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
            >
              syncdify.net
            </a>
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/privacy"
              className="underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
            >
              Privacy
            </Link>
            <Link
              href={SPOTIFY_CONNECT}
              className="underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
            >
              Connect Spotify
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CityTicker({ reduced }: { reduced: boolean }) {
  return (
    <span className="relative inline-block h-5 w-28 overflow-hidden text-right font-medium text-foreground">
      {reduced ? (
        "Tokyo · Berlin"
      ) : (
        <motion.span
          className="absolute right-0 top-0"
          animate={{ y: ["0%", "-20%", "-40%", "-60%", "-80%", "0%"] }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        >
          {cities.map((city) => (
            <span key={city} className="block h-5 leading-5">
              {city}
            </span>
          ))}
        </motion.span>
      )}
    </span>
  );
}