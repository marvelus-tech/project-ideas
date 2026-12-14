"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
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

  if (/\/chat\/[^/]+\/video\/?$/.test(pathname)) {
    return null;
  }

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-white/10 bg-background/95 shadow-[0_-8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/85"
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
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors",
                active ? "text-[var(--brand)]" : "text-muted-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl bg-white/5"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative z-10">
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                {showBadge ? (
                  <span
                    className="absolute -right-1.5 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[9px] font-bold leading-none text-black"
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