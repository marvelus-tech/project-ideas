import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { FeedbackLink } from "@/components/feedback/feedback-link";

export function legalPageMetadata(
  title: string,
  description: string,
  path: "privacy" | "terms",
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `https://syncdify.net/${path}`,
    },
  };
}

export function LegalPageShell({
  title,
  pagePath,
  children,
}: {
  title: string;
  pagePath: "/privacy" | "/terms";
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-lg px-5 py-10 leading-relaxed text-muted-foreground">
      <Link href="/" className="text-sm text-[var(--brand)] hover:underline">
        Back
      </Link>
      <h1 className="mt-6 text-3xl font-semibold text-foreground">{title}</h1>
      <div className="prose prose-invert mt-6 space-y-4 text-sm">{children}</div>
      <nav className="mt-10 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <Link href="/privacy" className="text-[var(--brand)] hover:underline">
          Privacy
        </Link>
        <Link href="/terms" className="text-[var(--brand)] hover:underline">
          Terms
        </Link>
        <FeedbackLink
          className="text-[var(--brand)] hover:underline"
          tags={{ pageLabel: title, pagePath }}
        />
      </nav>
    </main>
  );
}