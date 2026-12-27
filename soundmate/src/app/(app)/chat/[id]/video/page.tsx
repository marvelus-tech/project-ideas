"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { DailyVideoRoom } from "@/components/video/daily-video-room";
import { PremiumVideoUpsell } from "@/components/video/premium-video-upsell";
import { SpotifyJamPanel, type SpotifyJamTrack } from "@/components/video/spotify-jam-panel";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DemoVideoShell } from "@/components/demo/demo-video-shell";
import { usePreviewDemo } from "@/hooks/use-preview-demo";
import { DEMO_CONNECTION_ID } from "@/lib/demo-example-data";

type VideoSession = {
  roomUrl: string;
  token: string;
  peer: { display_name: string };
  track: SpotifyJamTrack | null;
};

export default function ConnectionVideoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const connectionId = params.id;
  const { active: demoActive, ready: demoReady } = usePreviewDemo();
  const isDemo =
    demoReady && demoActive && connectionId === DEMO_CONNECTION_ID;

  const [premium, setPremium] = useState<boolean | null>(null);
  const [checkoutAvailable, setCheckoutAvailable] = useState(false);
  const [session, setSession] = useState<VideoSession | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemo) return;
    let cancelled = false;
    async function init() {
      const statusRes = await fetch("/api/premium/status");
      if (cancelled) return;
      if (statusRes.ok) {
        const status = await statusRes.json();
        setPremium(Boolean(status.premium));
        setCheckoutAvailable(Boolean(status.checkoutAvailable));
        if (!status.premium) {
          setBlocked(true);
          return;
        }
      }

      const videoRes = await fetch(`/api/connections/${connectionId}/video`, {
        method: "POST",
      });
      if (cancelled) return;
      if (videoRes.status === 403) {
        setBlocked(true);
        setPremium(false);
        return;
      }
      if (videoRes.status === 404 || videoRes.status === 410) {
        router.replace("/chat");
        return;
      }
      if (!videoRes.ok) {
        const data = await videoRes.json().catch(() => ({}));
        setError(
          typeof data.error === "string"
            ? data.error
            : "Video could not start",
        );
        return;
      }
      const data = await videoRes.json();
      setSession({
        roomUrl: data.roomUrl,
        token: data.token,
        peer: data.peer,
        track: data.track,
      });
      setPremium(true);
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [connectionId, isDemo, router]);

  const onLeave = useCallback(() => {
    router.push(`/chat/${connectionId}`);
  }, [connectionId, router]);

  if (isDemo) {
    return <DemoVideoShell />;
  }

  if (blocked && premium === false) {
    return (
      <PremiumVideoUpsell
        checkoutAvailable={checkoutAvailable}
        connectionId={connectionId}
      />
    );
  }

  return (
    <div className="mx-auto flex h-dvh max-w-lg flex-col bg-background">
      <header className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <Link
          href={`/chat/${connectionId}`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "rounded-full text-[var(--brand)]",
          )}
        >
          <ChevronLeft className="size-5" />
          Chat
        </Link>
        <span className="truncate text-sm font-semibold">
          {session?.peer.display_name ?? "Video"}
        </span>
      </header>
      {error ? (
        <p className="p-4 text-center text-sm text-destructive">{error}</p>
      ) : session ? (
        <>
          <DailyVideoRoom
            roomUrl={session.roomUrl}
            token={session.token}
            peerName={session.peer.display_name}
            onLeave={onLeave}
          />
          <SpotifyJamPanel track={session.track} className="shrink-0" />
        </>
      ) : (
        <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          Loading video…
        </p>
      )}
    </div>
  );
}