"use client";

import { useEffect, useState } from "react";
import { AppShellWithNav } from "@/components/app-shell";
import {
  ChatConnectionCard,
  type ChatConnectionListItem,
} from "@/components/chat/chat-connection-card";

export default function ChatListPage() {
  const [connections, setConnections] = useState<ChatConnectionListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/connections")
      .then((r) => (r.ok ? r.json() : { connections: [] }))
      .then((data) => setConnections(data.connections ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShellWithNav title="Chats" meta="Threads">
      {loading ? (
        <p className="text-sync-label-tech text-[var(--text-muted)]">Loading</p>
      ) : connections.length === 0 ? (
        <div className="sync-panel sync-rule-left rounded-lg px-4 py-8 text-sm leading-relaxed text-[var(--text-secondary)]">
          Mutual matches appear here. When you both tap Connect on Matches, your thread shows up in
          this list.
        </div>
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