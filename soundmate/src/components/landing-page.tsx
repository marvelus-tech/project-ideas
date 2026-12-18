"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Globe2,
  Radio,
  Sparkles,
  Waves,
  Shield,
} from "lucide-react";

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
];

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
];

const trust = [
  "Music-only matching. No dating mechanics.",
  "No exact location shown. Only worldwide mood overlap.",
  "You control when you reconnect or decline.",
  "Delete your data anytime in Settings.",
  "Powered by Spotify. We never play music in-app.",
];

const audiences = [
  "Night-shift listeners",
  "Expats between time zones",
  "Festival aftermath",
  "Too niche for your local group chat",
];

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
];

function ConnectCta({ className }: { className?: string }) {
  return (
    <Link
      href="/api/auth/spotify"
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-12 rounded-full px-8 text-base shadow-lg shadow-[var(--brand)]/20",
        className,
      )}
    >
      Connect Spotify
      <ArrowRight className="size-4" />
    </Link>
  );
}

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-[var(--brand)]/15 blur-3xl"
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
        animate={reduceMotion ? undefined : { opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Waves className="absolute bottom-1/4 left-0 size-[120%] text-white/[0.03]" />
      </motion.div>

      <header className="relative z-10 mx-auto flex max-w-lg items-center justify-between px-5 py-5">
        <Link href="/" className="font-semibold tracking-tight">
          <span className="text-[var(--brand)]">Syncdify</span>
        </Link>
        <nav className="flex items-center gap-3 text-xs">
          <a
            href="#how"
            className="hidden text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:inline"
          >
            How it works
          </a>
          <Link
            href="/privacy"
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Privacy
          </Link>
          <Link
            href="/api/auth/spotify"
            className={cn(buttonVariants({ size: "sm" }), "h-8 rounded-full")}
          >
            Connect
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-lg px-5 pb-16 pt-4">
        <section className="text-center">
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-none border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground backdrop-blur-md"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Globe2 className="size-3.5 text-[var(--brand)]" aria-hidden />
            Worldwide · 24 hour mood window
          </motion.div>

          <motion.h1
            className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-[2.65rem]"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            Someone across the world is on your wavelength.
          </motion.h1>
          <motion.p
            className="mx-auto mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            Right now, it&apos;s backed by what you both played in the last 24
            hours, not a bio.
          </motion.p>

          <motion.div
            className="relative mx-auto mt-10 overflow-hidden rounded-none border border-white/10 bg-white/[0.03] p-5 ring-1 ring-white/5"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18 }}
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Radio className="size-3 text-[var(--brand)]" aria-hidden />
                Overlap detected
              </span>
              <CityTicker reduced={!!reduceMotion} />
            </div>
            <p className="mt-4 text-left text-sm font-medium">
              shared listening mood
            </p>
            <div className="mt-2 flex gap-1">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="h-8 flex-1 rounded-none bg-[var(--brand)]/40"
                  animate={
                    reduceMotion
                      ? undefined
                      : { opacity: [0.25, 0.85, 0.25], scaleY: [0.6, 1, 0.6] }
                  }
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    delay: i * 0.06,
                    ease: "easeInOut",
                  }}
                  style={{ transformOrigin: "bottom" }}
                />
              ))}
            </div>
          </motion.div>

          <motion.div
            className="mt-10 space-y-3"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.28 }}
          >
            <ConnectCta className="w-full sm:w-auto" />
            <p className="text-sm text-muted-foreground">
              See who&apos;s on your wavelength from the last 24 hours.
            </p>
          </motion.div>
        </section>

        <section id="how" className="mt-20 scroll-mt-8">
          <h2 className="text-center text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            How it works
          </h2>
          <ol className="mt-8 space-y-6">
            {steps.map((step, i) => (
              <motion.li
                key={step.title}
                className="glass-panel rounded-none p-5"
                initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.06 }}
              >
                <span className="text-xs font-semibold text-[var(--brand)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </motion.li>
            ))}
          </ol>
        </section>

        <section className="mt-20">
          <h2 className="text-center text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            What a match feels like
          </h2>
          <ul className="mt-8 space-y-3">
            {matchFeels.map((item) => (
              <li
                key={item.title}
                className="rounded-none border border-white/10 bg-white/[0.02] px-4 py-4"
              >
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <h2 className="flex items-center justify-center gap-2 text-center text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <Shield className="size-4" aria-hidden />
            Trust & boundaries
          </h2>
          <ul className="mt-8 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {trust.map((line) => (
              <li key={line} className="flex gap-2">
                <Sparkles
                  className="mt-0.5 size-3.5 shrink-0 text-[var(--brand)]"
                  aria-hidden
                />
                {line}
              </li>
            ))}
          </ul>
          <Link
            href="/privacy"
            className="mt-4 inline-block text-sm text-[var(--brand)] underline-offset-4 hover:underline"
          >
            Read the privacy policy
          </Link>
        </section>

        <section className="mt-16">
          <h2 className="text-center text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Who it&apos;s for
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {audiences.map((label) => (
              <span
                key={label}
                className="rounded-none border border-white/10 bg-white/5 px-3 py-2 text-center text-xs text-muted-foreground"
              >
                {label}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-center text-sm font-medium uppercase tracking-[0.16em] text-muted-foreground">
            FAQ
          </h2>
          <dl className="mt-8 space-y-6">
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

        <section className="mt-20 text-center">
          <ConnectCta className="w-full" />
          <p className="mt-4 text-xs text-muted-foreground">
            The aux cord across time zones.
          </p>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Syncdify ·{" "}
          <a
            href="https://syncdify.net"
            className="underline-offset-4 hover:underline"
          >
            syncdify.net
          </a>
        </p>
        <div className="mt-3 flex justify-center gap-4">
          <Link href="/privacy" className="underline-offset-4 hover:underline">
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  );
}

function CityTicker({ reduced }: { reduced: boolean }) {
  return (
    <span className="relative inline-block h-4 w-24 overflow-hidden text-right font-medium text-foreground">
      {reduced ? (
        "Tokyo → Berlin"
      ) : (
        <motion.span
          className="absolute right-0 top-0"
          animate={{ y: ["0%", "-20%", "-40%", "-60%", "-80%", "0%"] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
          {cities.map((city) => (
            <span key={city} className="block h-4 leading-4">
              {city}
            </span>
          ))}
        </motion.span>
      )}
    </span>
  );
}