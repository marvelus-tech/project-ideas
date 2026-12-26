import Link from "next/link";
import { AppFooter } from "@/components/feedback/app-footer";
import { AppMenuTriggerButton } from "@/components/app-menu-overlay";

export function AppShell({
  children,
  title,
  meta,
}: {
  children: React.ReactNode;
  title?: string;
  meta?: string;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-transparent pb-bottom-nav sync-page-inset">
      <header className="app-chrome-top sticky top-0 z-20 -mt-2 pt-[max(0.5rem,env(safe-area-inset-top,0px))]">
        <div className="flex h-14 items-center justify-between gap-3">
          <Link
            href="/home"
            className="font-[family-name:var(--font-display)] text-lg font-semibold lowercase tracking-tight text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--sync-core)]"
          >
            syncdify
          </Link>
          <div className="flex items-center gap-4">
            {meta ? (
              <span className="text-sync-label-tech text-[var(--text-muted)]">{meta}</span>
            ) : null}
            <AppMenuTriggerButton />
          </div>
        </div>
        {title ? (
          <h1 className="text-display-md text-balance pb-5 pt-1 capitalize">{title}</h1>
        ) : null}
      </header>
      <div className="flex-1">
        {children}
        <AppFooter />
      </div>
    </div>
  );
}

export function AppShellWithNav({
  children,
  title,
  meta,
}: {
  children: React.ReactNode;
  title?: string;
  meta?: string;
}) {
  return (
    <AppShell title={title} meta={meta}>
      {children}
    </AppShell>
  );
}