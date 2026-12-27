import Link from "next/link";
import { notFound } from "next/navigation";
import { PreviewDemoClient } from "@/components/demo/preview-demo-client";
import { SyncdifyWordmark } from "@/components/syncdify-wordmark";
import { isPreviewDeployment } from "@/lib/preview-deployment";

export const metadata = {
  title: "Design preview",
  robots: { index: false, follow: false },
};

export default function PreviewHubPage() {
  if (!isPreviewDeployment()) {
    notFound();
  }

  return (
    <div className="mesh-atmosphere sync-noise min-h-dvh">
      <div className="mx-auto max-w-xl sync-page-inset py-12">
        <Link href="/" className="sync-brand-link inline-flex">
          <SyncdifyWordmark variant="nav" />
        </Link>
        <h1 className="text-display-md mt-8">Design preview</h1>
        <p className="mt-4 text-pretty text-[var(--text-secondary)]">
          This hub exists only on Vercel preview deployments. Turn on demo mode to browse populated
          app screens without signing into Spotify. Example listeners and tracks are clearly labelled;
          nothing here touches production data.
        </p>
        <PreviewDemoClient />
        <div className="mt-8 space-y-3 text-sm">
          <p className="font-medium text-[var(--text-primary)]">Screens to review</p>
          <ul className="list-disc space-y-1 pl-5 text-[var(--text-secondary)]">
            <li>
              <Link href="/" className="text-[var(--sync-signal)] hover:underline">
                Landing
              </Link>
            </li>
            <li>
              <Link href="/home" className="text-[var(--sync-signal)] hover:underline">
                Now playing
              </Link>{" "}
              (enable demo first)
            </li>
            <li>
              <Link href="/matches" className="text-[var(--sync-signal)] hover:underline">
                Matches
              </Link>
            </li>
            <li>
              <Link href="/chat" className="text-[var(--sync-signal)] hover:underline">
                Chats
              </Link>
            </li>
            <li>
              <Link href="/settings" className="text-[var(--sync-signal)] hover:underline">
                Settings
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}