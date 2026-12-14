"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-10 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1"
      >
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--brand)]">
          Fam.FM
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
          Same song.
          <br />
          Same moment.
        </h1>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
          Fam.FM connects you with others who played the same track in the last
          24 hours. You have 24 hours from that shared listen to accept and
          chat. No feed, no dating, no playback in-app.
        </p>

        <motion.div
          className="mt-10 space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Link
            href="/api/auth/spotify"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 w-full rounded-full text-base",
            )}
          >
            Connect Spotify
            <ArrowRight className="size-4" />
          </Link>
          <p className="flex items-start gap-2 px-1 text-xs leading-relaxed text-muted-foreground">
            <Shield className="mt-0.5 size-3.5 shrink-0" />
            We store track IDs and timestamps for matching, then expire them after
            seven days. Disconnect anytime in settings.
          </p>
        </motion.div>
      </motion.div>

      <footer className="mt-8 flex gap-4 text-xs text-muted-foreground">
        <Link href="/privacy" className="underline-offset-4 hover:underline">
          Privacy
        </Link>
      </footer>
    </main>
  );
}