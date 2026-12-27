"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Home, MessageCircle, Settings } from "lucide-react";
import { MatchesNavIcon } from "@/components/overlap/matches-nav-icon";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/app-session-provider";

const links = [
  { href: "/home", label: "Now", icon: Home, badge: false },
  { href: "/matches", label: "Matches", icon: MatchesNavIcon, badge: true },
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
  if (pathname.startsWith("/chat/") && pathname !== "/chat") {
    return null;
  }

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-4 pb-[max(0.65rem,env(safe-area-inset-bottom,0px))] pt-2"
    >
      <div
        className="pointer-events-auto flex w-full max-w-md items-stretch justify-around gap-1 rounded-[20px] border border-[color-mix(in_oklch,var(--cream)_14%,transparent)] bg-[color-mix(in_oklch,#0e110e_86%,transparent)] p-1.5 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl"
        style={{ minHeight: "var(--bottom-nav-bar)" }}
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
                "relative flex min-w-[4.5rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-[15px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 ease-out",
                active
                  ? "text-[#D6FF8A] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--sync-signal)_20%,transparent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
              )}
            >
              {active && !reduceMotion ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-[15px] bg-[color-mix(in_srgb,var(--sync-signal)_10%,transparent)]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : active ? (
                <span className="absolute inset-0 rounded-[15px] bg-[color-mix(in_srgb,var(--sync-signal)_10%,transparent)]" />
              ) : null}
              <span className="relative z-10">
                <Icon className="size-5" strokeWidth={1.7} aria-hidden />
                {showBadge ? (
                  <span
                    className="absolute -right-2 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[var(--sync-signal)] px-1 text-[9px] font-bold leading-none text-[#07140A]"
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