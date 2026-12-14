"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Daily, {
  type DailyCall,
  type DailyParticipant,
} from "@daily-co/daily-js";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function attachTrack(
  el: HTMLVideoElement | null,
  participant: DailyParticipant | undefined,
  kind: "video" | "audio",
) {
  if (!el || !participant) return;
  const trackState = participant.tracks?.[kind];
  const track =
    trackState && "persistentTrack" in trackState
      ? trackState.persistentTrack
      : undefined;
  if (track) {
    el.srcObject = new MediaStream([track]);
    void el.play().catch(() => undefined);
  } else {
    el.srcObject = null;
  }
}

export function DailyVideoRoom({
  roomUrl,
  token,
  peerName,
  onLeave,
}: {
  roomUrl: string;
  token: string;
  peerName: string;
  onLeave: () => void;
}) {
  const callRef = useRef<DailyCall | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [joined, setJoined] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTracks = useCallback(() => {
    const call = callRef.current;
    if (!call) return;
    const participants = call.participants();
    const local = participants.local;
    const remote = Object.values(participants).find((p) => !p.local);
    attachTrack(localVideoRef.current, local, "video");
    attachTrack(remoteVideoRef.current, remote, "video");
    const audioTrack = remote?.tracks?.audio?.persistentTrack;
    const remoteAudio = document.getElementById(
      "famfm-remote-audio",
    ) as HTMLAudioElement | null;
    if (remoteAudio && audioTrack) {
      remoteAudio.srcObject = new MediaStream([audioTrack]);
      void remoteAudio.play().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const call = Daily.createCallObject({
      subscribeToTracksAutomatically: true,
    });
    callRef.current = call;

    const onUpdate = () => {
      if (!cancelled) refreshTracks();
    };

    call.on("joined-meeting", () => {
      if (!cancelled) {
        setJoined(true);
        refreshTracks();
      }
    });
    call.on("participant-updated", onUpdate);
    call.on("participant-joined", onUpdate);
    call.on("participant-left", onUpdate);
    call.on("error", (ev) => {
      if (!cancelled) setError(ev?.errorMsg ?? "Video error");
    });

    void call.join({ url: roomUrl, token }).catch((e: unknown) => {
      if (!cancelled) {
        setError(e instanceof Error ? e.message : "Could not join video");
      }
    });

    return () => {
      cancelled = true;
      call.off("joined-meeting", onUpdate);
      call.off("participant-updated", onUpdate);
      call.off("participant-joined", onUpdate);
      call.off("participant-left", onUpdate);
      void call.leave();
      call.destroy();
      callRef.current = null;
    };
  }, [roomUrl, token, refreshTracks]);

  const toggleMic = useCallback(() => {
    const call = callRef.current;
    if (!call) return;
    const next = !micOn;
    call.setLocalAudio(next);
    setMicOn(next);
  }, [micOn]);

  const toggleCam = useCallback(() => {
    const call = callRef.current;
    if (!call) return;
    const next = !camOn;
    call.setLocalVideo(next);
    setCamOn(next);
    setTimeout(refreshTracks, 200);
  }, [camOn, refreshTracks]);

  const leave = useCallback(() => {
    const call = callRef.current;
    if (call) void call.leave();
    onLeave();
  }, [onLeave]);

  return (
    <div className="relative flex min-h-[40vh] flex-1 flex-col bg-black/80">
      <audio id="famfm-remote-audio" autoPlay playsInline className="sr-only" />
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        aria-label={`${peerName} video`}
      />
      {!joined ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-muted-foreground">
          Joining video…
        </div>
      ) : null}
      {error ? (
        <p className="absolute left-3 right-3 top-3 rounded-lg bg-destructive/20 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
      <video
        ref={localVideoRef}
        autoPlay
        playsInline
        muted
        className={cn(
          "absolute bottom-24 right-3 z-10 h-28 w-20 overflow-hidden rounded-xl object-cover ring-2 ring-white/20 sm:h-36 sm:w-28",
          !camOn && "opacity-40",
        )}
        aria-label="Your video"
      />
      <div
        className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-gradient-to-t from-black/90 to-transparent px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-8"
      >
        <Button
          type="button"
          size="icon-lg"
          variant="secondary"
          className="rounded-full"
          aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
          onClick={toggleMic}
        >
          {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
        </Button>
        <Button
          type="button"
          size="icon-lg"
          variant="secondary"
          className="rounded-full"
          aria-label={camOn ? "Turn camera off" : "Turn camera on"}
          onClick={toggleCam}
        >
          {camOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
        </Button>
        <Button
          type="button"
          size="icon-lg"
          variant="destructive"
          className="rounded-full bg-destructive text-white hover:bg-destructive/90"
          aria-label="Leave call"
          onClick={leave}
        >
          <PhoneOff className="size-5" />
        </Button>
      </div>
    </div>
  );
}