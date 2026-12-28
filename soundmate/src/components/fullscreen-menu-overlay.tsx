"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMarketingMenu } from "@/components/marketing-menu-context";
import { useCallback, useEffect, useId, useRef } from "react";

const SPOTIFY_CONNECT = "/api/auth/spotify";

const menuLinks = [
  { index: "01", label: "What you get", href: "#features" },
  { index: "02", label: "How it works", href: "#how" },
  { index: "03", label: "FAQ", href: "#faq-heading" },
  { index: "04", label: "Privacy", href: "/privacy", external: false },
  { index: "05", label: "Terms", href: "/terms", external: false },
] as const;

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute("disabled") && el.offsetParent !== null,
  );
}

export function FullscreenMenuOverlay() {
  const { open, setOpen, triggerRef } = useMarketingMenu();
  const reduceMotion = useReducedMotion();
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    queueMicrotask(() => triggerRef.current?.focus());
  }, [setOpen, triggerRef]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !stageRef.current) return;
    const focusables = getFocusable(stageRef.current);
    focusables[0]?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !stageRef.current) return;

      const focusables = getFocusable(stageRef.current);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  const stageEase = [0.22, 1, 0.36, 1] as const;
  const stageMotion = reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.98 },
        animate: {
          opacity: 1,
          scale: 1,
          transition: { duration: 0.32, ease: stageEase },
        },
        exit: {
          opacity: 0,
          scale: 0.98,
          transition: { duration: 0.22, ease: stageEase },
        },
      };

  const backdropMotion = reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.32 } },
        exit: { opacity: 0, transition: { duration: 0.22 } },
      };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          role="presentation"
          {...backdropMotion}
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-[oklch(0.02_0_0/72%)]"
            aria-label="Close menu"
            onClick={close}
          />

          <motion.div
            ref={stageRef}
            id="marketing-menu-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="sync-marketing-menu relative z-[1] flex w-full max-w-[56rem] flex-col overflow-hidden rounded-[1.25rem] border border-[var(--hairline)] bg-[var(--surface-panel)] shadow-[0_24px_80px_oklch(0_0_0/45%)] max-h-[min(92dvh,44rem)]"
            onClick={(e) => e.stopPropagation()}
            {...stageMotion}
          >
            <div className="grid min-h-0 flex-1 md:grid-cols-[2fr_3fr]">
              <div className="mesh-atmosphere relative border-b border-[var(--hairline)] p-8 md:border-b-0 md:border-r md:p-10">
                <p
                  id={titleId}
                  className="max-w-[26ch] text-pretty text-[0.9375rem] font-normal leading-relaxed text-[var(--text-secondary)]"
                >
                  Connect Spotify and keep listening. Same songs, new matches in the background—up to three
                  days on your list.
                </p>
                <p className="text-sync-label-tech mt-6 text-[var(--text-muted)]">Explore</p>
              </div>

              <nav className="flex min-h-0 flex-col p-6 sm:p-8" aria-label="Menu">
                <ul className="list-none">
                  {menuLinks.map((item) => (
                    <li key={item.href} className="border-b border-[var(--hairline)]">
                      {item.href.startsWith("#") ? (
                        <a
                          href={item.href}
                          className="sync-link-underline group flex items-center gap-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                          onClick={close}
                        >
                          <span className="font-mono text-sync-label-tech w-8 text-[var(--text-secondary)]">
                            {item.index}
                          </span>
                          <span className="text-[0.9375rem] font-medium tracking-tight text-[var(--text-primary)] group-hover:text-[var(--sync-signal)]">
                            {item.label}
                          </span>
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="sync-link-underline group flex items-center gap-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
                          onClick={close}
                        >
                          <span className="font-mono text-sync-label-tech w-8 text-[var(--text-secondary)]">
                            {item.index}
                          </span>
                          <span className="text-[0.9375rem] font-medium tracking-tight text-[var(--text-primary)] group-hover:text-[var(--sync-signal)]">
                            {item.label}
                          </span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row sm:items-center">
                  <Link
                    href={SPOTIFY_CONNECT}
                    className={cn("sync-cta-ghost w-full sm:w-auto")}
                    onClick={close}
                  >
                    <span>Connect Spotify</span>
                    <span aria-hidden>→</span>
                  </Link>
                  <button
                    type="button"
                    className="sync-cta-ghost w-full sm:w-auto"
                    onClick={close}
                  >
                    <span>Close</span>
                    <span aria-hidden>✕</span>
                  </button>
                </div>
              </nav>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function MenuTriggerButton({ className }: { className?: string }) {
  const { open, toggle, triggerRef } = useMarketingMenu();

  return (
    <button
      ref={triggerRef}
      type="button"
      className={cn(
        "text-sync-label-ui text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]",
        className,
      )}
      aria-expanded={open}
      aria-controls="marketing-menu-dialog"
      onClick={toggle}
    >
      {open ? (
        <>
          Close Menu <span aria-hidden>✕</span>
        </>
      ) : (
        "Menu"
      )}
    </button>
  );
}