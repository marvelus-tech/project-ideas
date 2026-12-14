import Link from "next/link";

export const metadata = {
  title: "Privacy",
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
          Soundmate matches you with listeners on the same Spotify track within a
          short time window. We collect your Spotify display name, profile image,
          track identifiers, and timestamps needed for matching.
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