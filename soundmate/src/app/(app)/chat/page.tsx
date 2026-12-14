"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AppShellWithNav } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type ConnectionRow = {
  id: string;
  peer?: { display_name: string; avatar_url?: string | null };
  track?: {
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
};

export default function ChatListPage() {
  const [connections, setConnections] = useState<ConnectionRow[]>([]);

  useEffect(() => {
    fetch("/api/connections")
      .then((r) => (r.ok ? r.json() : { connections: [] }))
      .then((data) => setConnections(data.connections ?? []));
  }, []);

  return (
    <AppShellWithNav title="Chat">
      {connections.length === 0 ? (
        <Card className="glass-panel border-white/10 bg-transparent">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Mutual matches appear here. When you both tap Connect on the Matches
            tab, your thread opens here.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {connections.map((c) => (
            <li key={c.id}>
              <Link
                href={`/chat/${c.id}`}
                className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/[0.06]"
              >
                <Avatar className="size-11 ring-1 ring-white/10">
                  <AvatarImage src={c.peer?.avatar_url ?? undefined} />
                  <AvatarFallback>
                    {c.peer?.display_name?.slice(0, 1) ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {c.peer?.display_name ?? "Listener"}
                  </span>
                  {c.track?.name ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {c.track.name}
                      {c.track.artist ? ` · ${c.track.artist}` : null}
                    </span>
                  ) : null}
                </div>
                {c.track?.art ? (
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-md ring-1 ring-white/10">
                    <Image
                      src={c.track.art}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShellWithNav>
  );
}