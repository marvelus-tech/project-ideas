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

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const connectionId = params.id;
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

  useConnectionRealtime(connectionId, appendMessage);

  useEffect(() => {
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
  }, [connectionId, router]);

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
    [appendMessage, connectionId, selfId],
  );

  const endConnection = useCallback(async (): Promise<boolean> => {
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
  }, [connectionId, router]);

  const chatActive = meta?.active !== false;
  const peerName = meta?.peer.display_name ?? "Connection";

  return (
    <div className="mx-auto flex h-dvh max-w-lg flex-col bg-transparent">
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
      <div className="shrink-0 border-t border-[var(--hairline)] bg-[var(--surface-void)]/95 pb-[calc(var(--bottom-nav-bar)+env(safe-area-inset-bottom,0px)+0.25rem)]">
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