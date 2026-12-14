import { BottomNav } from "@/components/bottom-nav";

export function AppShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="mx-auto min-h-dvh max-w-lg px-4 pb-28 pt-6">
      {title ? (
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        </header>
      ) : null}
      {children}
    </div>
  );
}

export function AppShellWithNav({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <>
      <AppShell title={title}>{children}</AppShell>
      <BottomNav />
    </>
  );
}