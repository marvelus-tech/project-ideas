import Link from "next/link";
import { AppFooter } from "@/components/feedback/app-footer";
import { AppMenuTriggerButton } from "@/components/app-menu-overlay";
import { DemoBanner } from "@/components/demo/demo-banner";
import { SyncdifyWordmark } from "@/components/syncdify-wordmark";

export function AppShell({
  children,
  title,
  meta,
  description,
}: {
  children: React.ReactNode;
  title?: string;
  meta?: string;
  description?: string;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[88rem] flex-col bg-transparent pb-bottom-nav sync-page-inset">
      <header className="sticky top-0 z-20 -mt-2 border-b border-[color-mix(in_oklch,var(--cream)_8%,transparent)] bg-[color-mix(in_oklch,var(--surface-void)_72%,transparent)] pt-[max(0.5rem,env(safe-area-inset-top,0px))] backdrop-blur-xl supports-[backdrop-filter]:bg-[color-mix(in_oklch,var(--surface-void)_55%,transparent)]">
        <div className="flex h-14 items-center justify-between gap-3">
          <Link href="/home" className="sync-brand-link shrink-0">
            <SyncdifyWordmark variant="nav" />
          </Link>
          <div className="flex items-center gap-3">
            {meta ? (
              <span className="text-sync-meta hidden sm:inline">{meta}</span>
            ) : null}
            <AppMenuTriggerButton />
          </div>
        </div>
        {title ? (
          <div className="pb-6 pt-2 lg:pb-8">
            <h1 className="text-display-md text-balance">{title}</h1>
            {description ? (
              <p className="mt-2 max-w-xl text-pretty text-sm text-[var(--text-secondary)] sm:text-base">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>
      <div className="flex-1">
        <DemoBanner />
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
  description,
}: {
  children: React.ReactNode;
  title?: string;
  meta?: string;
  description?: string;
}) {
  return (
    <AppShell title={title} meta={meta} description={description}>
      {children}
    </AppShell>
  );
}