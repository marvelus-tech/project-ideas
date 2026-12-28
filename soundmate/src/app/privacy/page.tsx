import { LegalPageShell, legalPageMetadata } from "@/components/legal/legal-page-shell";
import { publicContactEmail } from "@/lib/contact-email";

export const metadata = legalPageMetadata(
  "Privacy",
  "How Syncdify uses Spotify listening data: 24-hour play retention, 72 hours to connect on matches, background sync, optional connection feed, and deletion choices.",
  "privacy",
);

const contact = publicContactEmail();

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy" pagePath="/privacy">
      <p>
        This Privacy Policy describes how <strong>MarvelUs Intel LLC</strong> (&quot;we,&quot;
        &quot;us&quot;) processes information when you use Syncdify at{" "}
        <a href="https://syncdify.net" className="text-[var(--brand)] hover:underline">
          syncdify.net
        </a>{" "}
        (the &quot;Service&quot;).
      </p>

      <h2 className="text-base font-semibold text-foreground">Contact</h2>
      <p>
        Privacy questions and data requests:{" "}
        <a href={`mailto:${contact}`} className="text-[var(--brand)] hover:underline">
          {contact}
        </a>
        .
      </p>

      <h2 className="text-base font-semibold text-foreground">Information we collect</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Spotify (with your consent):</strong> display name, profile image URL, Spotify
          user id, OAuth tokens stored on our server to refresh access, and listening metadata:
          track ids, titles, artist names, album art URLs, play timestamps, and whether a track was
          playing when polled.
        </li>
        <li>
          <strong>Profile you provide:</strong> optional display name override, optional account
          email (tester billing / Premium allowlist), optional country preference, avatar uploads.
        </li>
        <li>
          <strong>Matching and chat:</strong> match suggestions, connection records, and chat
          messages between mutually connected users.
        </li>
        <li>
          <strong>Feedback:</strong> optional messages you send through the in-app feedback form,
          including category, page context, and track context when you choose to attach it.
        </li>
        <li>
          <strong>Technical:</strong> session cookie, approximate country from IP when you have not
          set a country manually, and standard server logs.
        </li>
        <li>
          <strong>Optional Premium:</strong> if you use Stripe checkout, payment is processed by
          Stripe under their privacy policy; we store subscription status identifiers, not full card
          numbers.
        </li>
      </ul>

      <h2 className="text-base font-semibold text-foreground">How we use information</h2>
      <p>
        We use Spotify listening metadata only to find other listeners who played the same track
        within a <strong>24-hour matching window</strong>, to show you suggestions, and to display
        shared track context in chat. We do not sell personal information or use listening history
        for third-party advertising profiles.
      </p>
      <p>
        If you opt in under Settings (or at sign-up), we may show your captured Spotify plays from
        the <strong>past 24 hours</strong> to people you have an{" "}
        <strong>active mutual connection</strong> with on Syncdify. Sharing is off until you
        explicitly turn it on. Connections cannot see your feed when sharing is off, when you pause
        matching, or after a connection ends.
      </p>

      <h2 className="text-base font-semibold text-foreground">Retention</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Listening events:</strong> stored ephemerally; each row is deleted when{" "}
          <code className="text-foreground">expires_at</code> passes (typically{" "}
          <strong>24 hours after the play time</strong>). Turning matching off, disconnecting Spotify,
          or deleting your account deletes your listening events sooner.
        </li>
        <li>
          <strong>Match suggestions:</strong> we match when two listeners shared the same track
          within a rolling <strong>24-hour</strong> listen window. Pending suggestions stay available
          to connect for up to <strong>72 hours</strong> from that shared moment; we keep only the
          track id, title, artist, and art needed to show the card until it expires, then remove
          that display metadata. Stale rows are marked expired by scheduled cleanup.
        </li>
        <li>
          <strong>Chat:</strong> messages remain while a mutual connection is active and are removed
          when the connection or your account is deleted (database cascade).
        </li>
        <li>
          <strong>Spotify developer compliance:</strong> when you disconnect Spotify or delete your
          Syncdify account, we delete Spotify-sourced profile and listening data from our production
          database within <strong>five (5) days</strong> at latest (typically immediately on
          disconnect or deletion).
        </li>
      </ul>

      <h2 className="text-base font-semibold text-foreground">Background sync</h2>
      <p>
        While matching is on, we read your Spotify playback when you use the app (about every 20
        seconds for Now Playing in an open tab, about every 90 seconds to import recent plays) and
        about every five minutes on the server for accounts with matching enabled. This fills the
        24-hour match window without requiring you to stay on the home screen.
      </p>

      <h2 className="text-base font-semibold text-foreground">Your choices</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>Toggle matching off in the app to stop new listening ingestion and delete your events.</li>
        <li>
          Turn off &quot;Share my last 24 hours with my connections&quot; under Settings at any time
          to stop showing your recent plays to connections.
        </li>
        <li>Disconnect Spotify or delete your account under Settings.</li>
        <li>Control whether your country label appears on match cards.</li>
      </ul>

      <h2 className="text-base font-semibold text-foreground">Processors and hosts</h2>
      <p>
        We use Supabase (database and storage), Vercel (hosting), and Spotify (music metadata via
        their API). Video Premium features may use Daily.co when enabled. Each provider processes data
        under their own terms as our infrastructure vendor.
      </p>

      <h2 className="text-base font-semibold text-foreground">Security</h2>
      <p>
        Spotify refresh tokens and session data are stored server-side. We use HTTPS and restrict
        database access to the application service role for matching operations.
      </p>

      <h2 className="text-base font-semibold text-foreground">Children</h2>
      <p>
        Syncdify is for users 18+. We do not knowingly collect data from anyone under 18.
      </p>

      <h2 className="text-base font-semibold text-foreground">Changes</h2>
      <p>
        We may update this policy. The current version is always on this page with an updated
        effective date when material changes occur.
      </p>

      <p className="text-[var(--text-muted)]">
        Effective for syncdify.net. Spotify is a third-party service; your use of Spotify is also
        governed by Spotify&apos;s policies.
      </p>
    </LegalPageShell>
  );
}