"use client";

import { useEffect, useState } from "react";
import {
  formatReactionActivityLine,
  reactionReplyPrefill,
  type TrackReactionKind,
  type TrackReactionRow,
} from "@/lib/track-reactions";

export function PeerReactionActivity({
  connectionId,
  peerName,
  selfId,
  feedOpen,
  onReply,
}: {
  connectionId: string;
  peerName: string;
  selfId: string | null;
  feedOpen: boolean;
  onReply: (text: string) => void;
}) {
  const [items, setItems] = useState<TrackReactionRow[]>([]);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          `/api/connections/${connectionId}/reactions`,
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.degraded) {
          setEnabled(false);
          return;
        }
        setEnabled(data.enabled !== false);
        const rows = (data.reactions ?? []) as TrackReactionRow[];
        const peerOnly = rows.filter((r) => r.sender_id !== selfId).slice(0, 5);
        setItems(peerOnly);
      } catch {
        /* ignore */
      }
    }
    void load();
    const interval = setInterval(() => void load(), feedOpen ? 20_000 : 45_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [connectionId, selfId, feedOpen]);

  if (!enabled || items.length === 0) return null;

  return (
    <ul className="space-y-1.5 border-b border-[var(--hairline)] px-4 py-2">
      {items.map((row) => (
        <li
          key={row.id}
          className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]"
        >
          <span className="min-w-0 flex-1 leading-snug">
            {formatReactionActivityLine({
              peerName,
              kind: row.reaction as TrackReactionKind,
              trackName: row.track_name,
              createdAt: row.created_at,
            })}
          </span>
          <button
            type="button"
            className="sync-link-underline shrink-0 text-[11px] font-medium text-[var(--sync-core)]"
            onClick={() =>
              onReply(
                reactionReplyPrefill(
                  peerName,
                  row.reaction as TrackReactionKind,
                  row.track_name,
                ),
              )
            }
          >
            Reply
          </button>
        </li>
      ))}
    </ul>
  );
}