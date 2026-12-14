"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppShellWithNav } from "@/components/app-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConnectionRealtime } from "@/hooks/use-connection-realtime";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

type ConnectionMeta = {
  peer: { display_name: string; avatar_url?: string | null };
  track?: {
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
  active: boolean;
};

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [meta, setMeta] = useState<ConnectionMeta | null>(null);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const appendMessage = useCallback((m: Message) => {
    setMessages((prev) =>
      prev.some((x) => x.id === m.id) ? prev : [...prev, m],
    );
  }, []);

  useConnectionRealtime(params.id, appendMessage);

  const load = useCallback(async () => {
    const [msgRes, profRes, connRes] = await Promise.all([
      fetch(`/api/connections/${params.id}/messages`),
      fetch("/api/profile"),
      fetch(`/api/connections/${params.id}`),
    ]);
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
  }, [params.id, router]);

  useEffect(() => {
    load();
    const t = setInterval(load, 25_000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setText("");
    const optimisticId = `opt-${Date.now()}`;
    if (selfId) {
      appendMessage({
        id: optimisticId,
        sender_id: selfId,
        body,
        created_at: new Date().toISOString(),
      });
    }
    const res = await fetch(`/api/connections/${params.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setSending(false);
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
    } else {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      toast.error("Could not send message");
    }
  }

  async function endConnection() {
    const res = await fetch(`/api/connections/${params.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Connection ended");
      router.push("/chat");
    }
  }

  const peerName = meta?.peer.display_name ?? "Chat";

  return (
    <AppShellWithNav>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 gap-3">
          <Avatar className="size-11 ring-1 ring-white/10">
            <AvatarImage src={meta?.peer.avatar_url ?? undefined} />
            <AvatarFallback>{peerName.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold">{peerName}</h1>
            {meta?.track?.name ? (
              <p className="truncate text-xs text-muted-foreground">
                Shared listen · {meta.track.name}
                {meta.track.artist ? ` · ${meta.track.artist}` : null}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">Mutual connection</p>
            )}
          </div>
        </div>
        {meta?.track?.art ? (
          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10">
            <Image
              src={meta.track.art}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}
      </div>

      <div className="flex max-h-[calc(100dvh-14rem)] flex-col gap-4">
        <ul className="flex-1 space-y-2 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <li className="py-8 text-center text-sm text-muted-foreground">
              Say hi. You matched on the same listening moment.
            </li>
          ) : null}
          {messages.map((m) => {
            const mine = m.sender_id === selfId;
            return (
              <li
                key={m.id}
                className={cn("flex", mine ? "justify-end" : "justify-start")}
              >
                <span
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                    mine
                      ? "bg-[var(--brand)] text-black"
                      : "glass-panel text-foreground",
                  )}
                >
                  {m.body}
                </span>
              </li>
            );
          })}
          <div ref={endRef} />
        </ul>
        <form onSubmit={send} className="flex gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message about this shared listen…"
            className="rounded-full bg-white/5"
            disabled={meta?.active === false}
          />
          <Button
            type="submit"
            className="rounded-full"
            disabled={meta?.active === false || sending}
          >
            Send
          </Button>
        </form>
        <Button
          type="button"
          variant="ghost"
          className="text-xs text-muted-foreground"
          onClick={() => void endConnection()}
        >
          End connection
        </Button>
      </div>
    </AppShellWithNav>
  );
}