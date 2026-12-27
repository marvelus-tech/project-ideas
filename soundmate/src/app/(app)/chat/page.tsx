"use client";

import { useEffect, useState } from "react";
import { AppShellWithNav } from "@/components/app-shell";
import {
  ChatConnectionCard,
  type ChatConnectionListItem,
} from "@/components/chat/chat-connection-card";
import { ExampleChatPreview } from "@/components/demo/example-chat-preview";
import { EmptyOverlapState } from "@/components/overlap/empty-overlap-state";
import { usePreviewDemo } from "@/hooks/use-preview-demo";

export default function ChatListPage() {
  const [connections, setConnections] = useState<ChatConnectionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { active: demoActive, ready: demoReady } = usePreviewDemo();

  useEffect(() => {
    if (!demoReady) return;
    if (demoActive) {
      setLoading(false);
      return;
    }
    fetch("/api/connections")
      .then((r) => (r.ok ? r.json() : { connections: [] }))
      .then((data) => setConnections(data.connections ?? []))
      .finally(() => setLoading(false));
  }, [demoActive, demoReady]);

  return (
    <AppShellWithNav
      title="Chats"
      description="Threads with people you both chose to connect with."
    >
      {demoActive ? (
        <ExampleChatPreview />
      ) : loading ? (
        <p className="text-sync-meta animate-pulse">Loading chats…</p>
      ) : connections.length === 0 ? (
        <EmptyOverlapState
          title="No chats yet"
          body="When you and someone both tap Connect on a match, your thread appears here."
        />
      ) : (
        <ul className="sync-panel divide-y divide-[var(--hairline)] overflow-hidden rounded-lg">
          {connections.map((c) => (
            <li key={c.id}>
              <ChatConnectionCard connection={c} />
            </li>
          ))}
        </ul>
      )}
    </AppShellWithNav>
  );
}