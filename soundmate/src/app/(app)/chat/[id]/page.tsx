"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ChatComposer } from "@/components/chat/chat-composer";
import { ConnectionListeningPanel } from "@/components/chat/connection-listening-panel";
import { PeerReactionActivity } from "@/components/chat/peer-reaction-activity";
import { MatchIcebreakerChip } from "@/components/liner-notes/match-icebreaker-chip";
import {
  ChatMessageList,
  type ChatMessage,
} from "@/components/chat/chat-message-list";
import {
  ChatThreadHeader,
  type ChatThreadMeta,
} from "@/components/chat/chat-thread-header";
import { useConnectionRealtime } from "@/hooks/use-connection-realtime";
import { usePreviewDemo } from "@/hooks/use-preview-demo";
import {
  DEMO_CONNECTION_ID,
  DEMO_SELF_ID,
  exampleChatMessages,
  exampleChatMeta,
} from "@/lib/demo-example-data";

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const connectionId = params.id;
  const { active: demoActive, ready: demoReady } = usePreviewDemo();
  const isDemoThread = demoReady && demoActive && connectionId === DEMO_CONNECTION_ID;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [meta, setMeta] = useState<ChatThreadMeta | null>(null);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [ending, setEnding] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [composerPrefill, setComposerPrefill] = useState<string | null>(null);
  const listeningTriggerRef = useRef<HTMLElement | null>(null);

  const appendMessage = useCallback((m: ChatMessage) => {
    setMessages((prev) =>
      prev.some((x) => x.id === m.id) ? prev : [...prev, m],
    );
  }, []);

  useConnectionRealtime(isDemoThread ? "" : connectionId, appendMessage);

  useEffect(() => {
    if (isDemoThread) {
      setMeta(exampleChatMeta);
      setMessages(exampleChatMessages);
      setSelfId(DEMO_SELF_ID);
      setReady(true);
      return;
    }
    let cancelled = false;
    async function load() {
      const [msgRes, profRes, connRes] = await Promise.all([
        fetch(`/api/connections/${connectionId}/messages`),
        fetch("/api/profile"),
        fetch(`/api/connections/${connectionId}`),
      ]);
      if (cancelled) return;
      if (msgRes.status === 404 || connRes.status === 404) {
        router.replace("/chat");
        return;
      }
      if (connRes.ok) {
        const conn = await connRes.json();
        setMeta(conn.connection ?? null);
        if (conn.connection && !conn.connection.active) {
          toast.message("This connection has ended");
        }
      }
      if (msgRes.ok) {
        const data = await msgRes.json();
        setMessages(data.messages ?? []);
      }
      if (profRes.ok) {
        const prof = await profRes.json();
        setSelfId(prof.profile?.id ?? null);
      }
      setReady(true);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [connectionId, isDemoThread, router]);

  useEffect(() => {
    if (searchParams.get("panel") === "listening" && ready) {
      setPanelOpen(true);
    }
  }, [searchParams, ready]);

  useEffect(() => {
    const prefill = searchParams.get("prefill");
    if (prefill && ready) {
      setComposerPrefill(prefill);
      router.replace(`/chat/${connectionId}`, { scroll: false });
    }
  }, [searchParams, ready, connectionId, router]);

  useEffect(() => {
    function onOpen(e: Event) {
      const detail = (e as CustomEvent<{ connectionId: string }>).detail;
      if (detail?.connectionId === connectionId) {
        setPanelOpen(true);
      }
    }
    window.addEventListener("syncdify:open-listening-panel", onOpen);
    return () =>
      window.removeEventListener("syncdify:open-listening-panel", onOpen);
  }, [connectionId]);

  const closePanel = useCallback(() => {
    setPanelOpen(false);
    if (searchParams.get("panel") === "listening") {
      router.replace(`/chat/${connectionId}`, { scroll: false });
    }
    listeningTriggerRef.current?.focus();
  }, [connectionId, router, searchParams]);

  const openPanel = useCallback(() => {
    listeningTriggerRef.current = document.activeElement as HTMLElement;
    setPanelOpen(true);
  }, []);

  const sendMessage = useCallback(
    async (body: string): Promise<boolean> => {
      if (isDemoThread) {
        appendMessage({
          id: `ex-opt-${Date.now()}`,
          sender_id: DEMO_SELF_ID,
          body,
          created_at: new Date().toISOString(),
        });
        return true;
      }
      const optimisticId = `opt-${Date.now()}`;
      if (selfId) {
        appendMessage({
          id: optimisticId,
          sender_id: selfId,
          body,
          created_at: new Date().toISOString(),
        });
      }
      const res = await fetch(`/api/connections/${connectionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) =>
          prev
            .filter((m) => m.id !== optimisticId)
            .concat(data.message)
            .filter(
              (m, i, arr) => arr.findIndex((x) => x.id === m.id) === i,
            ),
        );
        return true;
      }
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      toast.error("Could not send message");
      return false;
    },
    [appendMessage, connectionId, isDemoThread, selfId],
  );

  const endConnection = useCallback(async (): Promise<boolean> => {
    if (isDemoThread) {
      toast.message("Preview demo — connection not ended.");
      return false;
    }
    setEnding(true);
    try {
      const res = await fetch(`/api/connections/${connectionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Connection ended");
        router.push("/chat");
        return true;
      }
      toast.error("Could not end connection");
      return false;
    } finally {
      setEnding(false);
    }
  }, [connectionId, isDemoThread, router]);

  const chatActive = meta?.active !== false;
  const peerName = meta?.peer.display_name ?? "Connection";

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col bg-transparent">
      {isDemoThread ? (
        <p className="shrink-0 border-b border-[color-mix(in_srgb,var(--sync-signal)_20%,transparent)] bg-[color-mix(in_srgb,var(--sync-signal)_6%,transparent)] px-3 py-2 text-center text-xs text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--sync-signal)]">Example chat.</span>{" "}
          Messages are sample only.
        </p>
      ) : null}
      <ChatThreadHeader
        meta={meta}
        connectionId={connectionId}
        ending={ending}
        onEndConnection={endConnection}
        listeningFeedOpen={panelOpen}
        onOpenListeningFeed={chatActive ? openPanel : undefined}
      />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3">
        {ready ? (
          <ChatMessageList messages={messages} selfId={selfId} />
        ) : (
          <p className="py-8 text-center text-xs text-muted-foreground">
            Loading…
          </p>
        )}
      </div>
      <div className="shrink-0 border-t border-[var(--hairline)] bg-[color-mix(in_oklch,var(--surface-void)_92%,transparent)] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <PeerReactionActivity
          connectionId={connectionId}
          peerName={peerName}
          selfId={selfId}
          feedOpen={panelOpen}
          onReply={(text) => setComposerPrefill(text)}
        />
        {meta?.track?.id ? (
          <div className="px-4 pt-2">
            <MatchIcebreakerChip
              trackId={meta.track.id}
              trackName={meta.track.name}
              onUse={(text) => setComposerPrefill(text)}
            />
          </div>
        ) : null}
        <ChatComposer
          disabled={!chatActive || !ready}
          onSend={sendMessage}
          prefill={composerPrefill}
          onPrefillConsumed={() => setComposerPrefill(null)}
          placeholder={
            chatActive
              ? "Message about this shared listen…"
              : "Connection ended"
          }
        />
      </div>
      <ConnectionListeningPanel
        open={panelOpen}
        connectionId={connectionId}
        peerName={peerName}
        peerAvatarUrl={meta?.peer.avatar_url}
        peerCountry={meta?.peer.country}
        connectionActive={chatActive}
        viewerId={selfId}
        onClose={closePanel}
        onMention={(text) => {
          setComposerPrefill(text);
          closePanel();
        }}
      />
    </div>
  );
}