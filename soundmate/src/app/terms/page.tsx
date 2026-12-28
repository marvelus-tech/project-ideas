import { LegalPageShell, legalPageMetadata } from "@/components/legal/legal-page-shell";
import { publicContactEmail } from "@/lib/contact-email";

export const metadata = legalPageMetadata(
  "Terms",
  "Syncdify terms: Spotify listening matches, 24-hour window, 72 hours to connect, background sync, liner notes, chat conduct, and age 18+.",
  "terms",
);

const contact = publicContactEmail();

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms" pagePath="/terms">
      <p>
        These Terms govern your use of Syncdify at{" "}
        <a href="https://syncdify.net" className="text-[var(--brand)] hover:underline">
          syncdify.net
        </a>{" "}
        (the &quot;Service&quot;), operated by <strong>MarvelUs Intel LLC</strong> (&quot;we,&quot;
        &quot;us&quot;). By using the Service or connecting Spotify, you agree to these Terms and our{" "}
        <a href="/privacy" className="text-[var(--brand)] hover:underline">
          Privacy Policy
        </a>
        .
      </p>

      <h2 className="text-base font-semibold text-foreground">Eligibility</h2>
      <p>
        You must be at least <strong>18 years old</strong> (or the age of majority where you live)
        to use Syncdify. The Service is not directed at children. By using Syncdify you represent
        that you meet this requirement.
      </p>

      <h2 className="text-base font-semibold text-foreground">What Syncdify does</h2>
      <p>
        Syncdify is a social listening companion. With your consent we read Spotify metadata (recent
        and current plays) to suggest matches when you and another listener played the same track
        within a rolling 24-hour window. Pending suggestions stay available to connect for up to 72
        hours from that overlap. We do not stream or host music; playback stays in Spotify.
      </p>
      <p>
        While matching is on, we may sync playback when you use the app and about every five minutes
        in the background, as described in our Privacy Policy. Listening data we keep for matching
        is removed 24 hours after each play time.
      </p>
      <p>
        In the app you may see live liner notes (public facts about a track), a personal 24-hour
        recap card, track reactions on an opted-in connection feed, and anonymous near-miss
        nudges when overlap was within 30 minutes. Chat opens only after both users connect on a
        shared track.
      </p>
      <p>
        Optional connection listening feed: if you explicitly opt in, your mutually connected
        listeners may view tracks Syncdify captured from your Spotify plays in the past 24 hours.
        You can withdraw that consent anytime under Settings. There is no paid tier for this
        feature.
      </p>

      <h2 className="text-base font-semibold text-foreground">
        Spotify Platform Rules (Section V.11)
      </h2>
      <p>When you use Syncdify with Spotify, you agree that:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>(a) Personal use.</strong> You use Spotify content surfaced through Syncdify only
          for personal, non-commercial listening and social connection, consistent with Spotify&apos;s
          Terms of Use.
        </li>
        <li>
          <strong>(b) No misrepresentation.</strong> Syncdify is not affiliated with, endorsed by, or
          sponsored by Spotify. We do not claim ownership of Spotify marks or catalog content.
        </li>
        <li>
          <strong>(c) Spotify accounts.</strong> You are responsible for your Spotify account and
          must comply with Spotify&apos;s terms, policies, and any territorial restrictions Spotify
          applies to your account.
        </li>
        <li>
          <strong>(d) Data and privacy.</strong> We handle Spotify-related data only as described in
          our Privacy Policy, including deletion within the periods stated there and upon disconnect
          or account deletion.
        </li>
        <li>
          <strong>(e) Acceptable use.</strong> You will not scrape, redistribute, or publicly
          republish Spotify content outside the features we provide; attempt to circumvent Spotify
          or Syncdify security; or use the Service for spam, harassment, or illegal activity.
        </li>
      </ul>

      <h2 className="text-base font-semibold text-foreground">Chat and conduct</h2>
      <p>
        Chat is available only after both users mutually connect on a shared track. You are
        responsible for what you send. Do not harass, threaten, dox, send unsolicited sexual
        content, promote hate or violence, or use the Service for dating spam. We may remove
        access, disable connections, or delete accounts that violate these rules or applicable law.
        Report abuse to{" "}
        <a href={`mailto:${contact}`} className="text-[var(--brand)] hover:underline">
          {contact}
        </a>
        .
      </p>

      <h2 className="text-base font-semibold text-foreground">Your account</h2>
      <p>
        You may disconnect Spotify or delete your account in Settings at any time. Deleting your
        account removes your profile and associated listening and chat data from our systems, subject
        to short backup retention described in the Privacy Policy.
      </p>

      <h2 className="text-base font-semibold text-foreground">DMCA / copyright</h2>
      <p>
        Syncdify does not host music files. If you believe content in chat or elsewhere on the
        Service infringes your copyright, send a notice to our designated agent:
      </p>
      <p>
        MarvelUs Intel LLC (Syncdify)
        <br />
        DMCA Agent
        <br />
        Email:{" "}
        <a href={`mailto:${contact}`} className="text-[var(--brand)] hover:underline">
          {contact}
        </a>
      </p>
      <p>
        Include identification of the work, the material you believe infringes, your contact
        information, a good-faith statement, and your signature (physical or electronic) as required
        under 17 U.S.C. § 512.
      </p>

      <h2 className="text-base font-semibold text-foreground">Disclaimers</h2>
      <p>
        The Service is provided &quot;as is.&quot; We do not guarantee matches, uptime, or
        compatibility with every Spotify client. To the extent permitted by law, MarvelUs Intel LLC
        disclaims warranties and limits liability for indirect or consequential damages.
      </p>

      <h2 className="text-base font-semibold text-foreground">Changes</h2>
      <p>
        We may update these Terms. Continued use after changes are posted constitutes acceptance.
        Material changes will be reflected on this page.
      </p>

      <p>
        Questions:{" "}
        <a href={`mailto:${contact}`} className="text-[var(--brand)] hover:underline">
          {contact}
        </a>
        .
      </p>
    </LegalPageShell>
  );
}