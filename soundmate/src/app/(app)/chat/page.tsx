"use client";

import { useEffect, useState } from "react";
import { AppShellWithNav } from "@/components/app-shell";
import {
  ChatConnectionCard,
  type ChatConnectionListItem,
} from "@/components/chat/chat-connection-card";
import { Card, CardContent } from "@/components/ui/card";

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
    <AppShellWithNav title="Chats">
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : connections.length === 0 ? (
        <Card className="glass-panel border-white/10 bg-transparent">
          <CardContent className="py-8 text-center text-xs leading-relaxed text-muted-foreground">
            Mutual matches appear here. When you both tap Connect on Matches,
            your thread shows up in this list.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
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