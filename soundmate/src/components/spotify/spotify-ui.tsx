import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { spotifyTrackWebUrl } from "@/lib/spotify-jam";
import { normalizeSpotifyTrackId } from "@/lib/track-id";
import { cn } from "@/lib/utils";

export function SpotifyBrandMark({
  className,
  size = 20,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <Image
      src="/spotify/spotify-icon.svg"
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden
    />
  );
}

/** Spotify Platform attribution for track surfaces. */
export function SpotifyTrackAttribution({
  trackId,
  className,
}: {
  trackId: string | null | undefined;
  className?: string;
}) {
  const id = normalizeSpotifyTrackId(trackId ?? "");
  if (!id) return null;
  const href = spotifyTrackWebUrl(id);
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <SpotifyBrandMark size={18} />
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="sync-link-underline inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        Open in Spotify
        <ExternalLink className="size-3" aria-hidden />
      </a>
    </div>
  );
}

export function SpotifyPoweredFooter({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-xs text-[var(--text-secondary)]", className)}>
      <SpotifyBrandMark size={16} />
      <span>Powered by Spotify</span>
    </p>
  );
}

export function SpotifyConnectAgreement({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs leading-relaxed text-[var(--text-muted)]", className)}>
      By connecting Spotify you agree to our{" "}
      <Link href="/terms" className="text-[var(--brand)] hover:underline">
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/privacy" className="text-[var(--brand)] hover:underline">
        Privacy Policy
      </Link>
      . You&apos;ll choose whether connections can see your last 24 hours of
      listening.
    </p>
  );
}

export function AlbumArtSquare({
  src,
  alt = "",
  sizeClass = "size-14",
  priority,
}: {
  src: string | null | undefined;
  alt?: string;
  sizeClass?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--surface-raised)]",
        sizeClass,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-contain"
          sizes="176px"
          priority={priority}
          unoptimized
        />
      ) : null}
    </div>
  );
}