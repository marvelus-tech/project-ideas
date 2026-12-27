"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Home, MessageCircle, Radio, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/app-session-provider";

const links = [
  { href: "/home", label: "Now", icon: Home, badge: false },
  { href: "/matches", label: "Matches", icon: Radio, badge: true },
  { href: "/chat", label: "Chats", icon: MessageCircle, badge: false },
  { href: "/settings", label: "Settings", icon: Settings, badge: false },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { pendingMatchCount } = useAppSession();
  const reduceMotion = useReducedMotion();

  if (/\/chat\/[^/]+\/video\/?$/.test(pathname)) {
    return null;
  }

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-[var(--hairline)] bg-[var(--surface-void)]/95"
    >
      <div
        className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-1.5"
        style={{
          minHeight: "var(--bottom-nav-bar)",
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))",
        }}
      >
        {links.map(({ href, label, icon: Icon, badge }) => {
          const active =
            pathname === href || (href !== "/home" && pathname.startsWith(href));
          const showBadge = badge && pendingMatchCount > 0;
          const badgeLabel =
            pendingMatchCount > 9 ? "9+" : String(pendingMatchCount);
          const aria =
            href === "/matches" && showBadge
              ? `Matches, ${pendingMatchCount} new`
              : label;

          return (
            <Link
              key={href}
              href={href}
              aria-label={aria}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors duration-150 ease-out",
                active
                  ? "text-[var(--sync-signal)] drop-shadow-[0_0_12px_color-mix(in_srgb,var(--sync-signal)_35%,transparent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
              )}
            >
              {active && !reduceMotion ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-lg bg-[var(--surface-raised)]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : active ? (
                <span className="absolute inset-0 rounded-lg bg-[var(--surface-raised)]" />
              ) : null}
              <span className="relative z-10">
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                {showBadge ? (
                  <span
                    className="absolute -right-1.5 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[var(--sync-core)] px-1 text-[9px] font-bold leading-none text-[var(--sync-ink)]"
                    aria-hidden
                  >
                    {badgeLabel}
                  </span>
                ) : null}
              </span>
              <span className="relative z-10" aria-hidden={showBadge}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}