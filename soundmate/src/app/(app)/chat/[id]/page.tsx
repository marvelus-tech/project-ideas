"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShellWithNav } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const [msgRes, profRes] = await Promise.all([
      fetch(`/api/connections/${params.id}/messages`),
      fetch("/api/profile"),
    ]);
    if (msgRes.status === 404) {
      router.replace("/chat");
      return;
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
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    const res = await fetch(`/api/connections/${params.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
    }
  }

  return (
    <AppShellWithNav title="Chat">
      <div className="flex max-h-[calc(100dvh-10rem)] flex-col gap-4">
        <ul className="flex-1 space-y-2 overflow-y-auto pr-1">
          {messages.map((m) => {
            const mine = m.sender_id === selfId;
            return (
              <li
                key={m.id}
                className={cn("flex", mine ? "justify-end" : "justify-start")}
              >
                <span
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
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
            placeholder="Say something about this track…"
            className="rounded-full bg-white/5"
          />
          <Button type="submit" className="rounded-full">
            Send
          </Button>
        </form>
      </div>
    </AppShellWithNav>
  );
}