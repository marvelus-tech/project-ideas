"use client";

import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { peerDisplayLabel } from "@/lib/peer-label";
import { cn } from "@/lib/utils";

export type ChatConnectionListItem = {
  id: string;
  peer?: { display_name: string; avatar_url?: string | null };
  track?: {
    name: string | null;
    artist: string | null;
    art: string | null;
  } | null;
  lastMessage?: { body: string; created_at: string } | null;
};

export function ChatConnectionCard({ connection: c }: { connection: ChatConnectionListItem }) {
  const name = c.peer?.display_name ?? peerDisplayLabel(null);
  const preview = c.lastMessage?.body?.trim();

  return (
    <Link
      href={`/chat/${c.id}`}
      className={cn(
        "flex items-center gap-3 border border-white/10 bg-white/[0.03] px-3 py-3 transition hover:bg-white/[0.06]",
      )}
    >
      <Avatar className="size-12 shrink-0 ring-1 ring-white/10">
        <AvatarImage src={c.peer?.avatar_url ?? undefined} />
        <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{name}</span>
        {preview ? (
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {preview}
          </span>
        ) : c.track?.name ? (
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {c.track.name}
            {c.track.artist ? ` · ${c.track.artist}` : null}
          </span>
        ) : (
          <span className="mt-0.5 block text-xs text-muted-foreground">
            Tap to open thread
          </span>
        )}
      </div>
      {c.track?.art ? (
        <div className="relative size-11 shrink-0 overflow-hidden ring-1 ring-white/10">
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
  );
}