import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Syncdify uses Spotify listening data, chat storage, and your choices to delete or disconnect.",
  alternates: {
    canonical: "https://syncdify.net/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-lg px-5 py-10 leading-relaxed text-muted-foreground">
      <Link href="/" className="text-sm text-[var(--brand)] hover:underline">
        Back
      </Link>
      <h1 className="mt-6 text-3xl font-semibold text-foreground">Privacy</h1>
      <div className="prose prose-invert mt-6 space-y-4 text-sm">
        <p>
          Syncdify matches you with listeners who played the same Spotify track
          within the last 24 hours. Each suggestion stays open for 24 hours
          from your latest overlapping listen on that track, then expires.
          We collect your
          Spotify display name, profile image, track identifiers, and timestamps
          used only for that matching window.
        </p>
        <p>
          Listening events expire automatically after seven days. Turning matching
          off or disconnecting Spotify deletes your ephemeral listening data from
          our database.
        </p>
        <p>
          Chat messages are stored only for active mutual connections. We do not
          sell personal data or build advertising profiles.
        </p>
        <p>
          Questions: contact the Listen-Fam project maintainer via your usual
          project channel.
        </p>
      </div>
    </main>
  );
}