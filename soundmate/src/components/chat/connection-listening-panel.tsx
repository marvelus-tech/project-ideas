"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { toast } from "sonner";
import { ListeningFeedRow } from "@/components/chat/listening-feed-row";
import { PeerCountryLine, type PeerCountryUi } from "@/components/peer-country-line";
import { SpotifyPoweredFooter } from "@/components/spotify/spotify-ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { ListeningFeedItem } from "@/lib/listening-feed";
import type { TrackReactionKind, TrackReactionRow } from "@/lib/track-reactions";
import { formatMessageTimestamp } from "@/lib/chat-time";
import { mentionInChatText, windowStartIso } from "@/lib/listening-feed";
import { cn } from "@/lib/utils";
import { DEMO_CONNECTION_ID } from "@/lib/demo-example-data";
import { exampleListeningFeedItems } from "@/lib/demo-listening-feed";

const EMPTY_REACTIONS = new Set<TrackReactionKind>();

type FeedResponse = {
  connectionId: string;
  peer: {
    display_name: string;
    avatar_url?: string | null;
    country?: PeerCountryUi | null;
  };
  visible: boolean;
  reason?: string;
  windowStart?: string;
  items: ListeningFeedItem[];
  nextCursor: string | null;
};

export function ConnectionListeningPanel({
  open,
  connectionId,
  peerName,
  peerAvatarUrl,
  peerCountry,
  connectionActive,
  viewerId,
  onClose,
  onMention,
  onFeedStatus,
}: {
  open: boolean;
  connectionId: string;
  viewerId?: string | null;
  peerName: string;
  peerAvatarUrl?: string | null;
  peerCountry?: PeerCountryUi | null;
  connectionActive: boolean;
  onClose: () => void;
  onMention: (text: string) => void;
  onFeedStatus?: (status: {
    visible: boolean;
    itemCount: number;
    reason: "ok" | "private" | "not_found" | "ended";
  }) => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [data, setData] = useState<FeedResponse | null>(null);
  const [moreCursor, setMoreCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reactionsDegraded, setReactionsDegraded] = useState(false);
  const [myReactionsByTrack, setMyReactionsByTrack] = useState<
    Map<string, Set<TrackReactionKind>>
  >(new Map());

  const load = useCallback(
    async (cursor?: string | null, append = false) => {
      if (connectionId === DEMO_CONNECTION_ID) {
        setData({
          connectionId: DEMO_CONNECTION_ID,
          peer: {
            display_name: peerName,
            avatar_url: peerAvatarUrl,
            country: peerCountry,
          },
          visible: true,
          windowStart: new Date(Date.now() - 86_400_000).toISOString(),
          items: exampleListeningFeedItems,
          nextCursor: null,
        });
        setMoreCursor(null);
        setLoading(false);
        setLoadingMore(false);
        onFeedStatus?.({
          visible: true,
          itemCount: exampleListeningFeedItems.length,
          reason: "ok",
        });
        return;
      }
      if (!connectionActive) {
        onFeedStatus?.({
          visible: false,
          itemCount: 0,
          reason: "ended",
        });
        return;
      }
      if (append) setLoadingMore(true);
      else {
        setLoading(true);
        setError(false);
      }
      try {
        const q = new URLSearchParams();
        if (cursor) q.set("cursor", cursor);
        const res = await fetch(
          `/api/connections/${connectionId}/listening?${q.toString()}`,
        );
        if (res.status === 404) {
          toast.message("This connection has ended");
          onClose();
          onFeedStatus?.({
            visible: false,
            itemCount: 0,
            reason: "ended",
          });
          return;
        }
        if (!res.ok) {
          setError(true);
          return;
        }
        const json = (await res.json()) as FeedResponse;
        if (append) {
          setData((prev) =>
            prev
              ? {
                  ...json,
                  items: [...prev.items, ...json.items],
                }
              : json,
          );
        } else {
          setData(json);
        }
        setMoreCursor(json.nextCursor);
        onFeedStatus?.({
          visible: json.visible,
          itemCount: json.items.length,
          reason: json.visible ? "ok" : "private",
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [connectionActive, connectionId, onClose, onFeedStatus],
  );

  const loadReactions = useCallback(
    async (viewerId?: string) => {
      try {
        const res = await fetch(
          `/api/connections/${connectionId}/reactions`,
        );
        if (!res.ok) return;
        const json = await res.json();
        setReactionsDegraded(Boolean(json.degraded));
        if (json.degraded || !Array.isArray(json.reactions)) return;
        const map = new Map<string, Set<TrackReactionKind>>();
        if (!viewerId) return;
        for (const row of json.reactions as TrackReactionRow[]) {
          if (row.sender_id !== viewerId) continue;
          const set = map.get(row.track_id) ?? new Set();
          set.add(row.reaction as TrackReactionKind);
          map.set(row.track_id, set);
        }
        setMyReactionsByTrack(map);
      } catch {
        /* ignore */
      }
    },
    [connectionId],
  );

  useEffect(() => {
    if (!open) return;
    void load(null, false);
    void loadReactions(viewerId ?? undefined);
  }, [open, load, loadReactions, viewerId]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const windowLabel = data?.windowStart
    ? formatMessageTimestamp(data.windowStart)
    : formatMessageTimestamp(windowStartIso());

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close listening feed"
            className="listening-feed-backdrop fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: reduceMotion ? 1 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={cn(
              "listening-feed-panel fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-[var(--surface-panel)] shadow-[-8px_0_32px_rgba(0,0,0,0.35)] md:w-[400px]",
              "border-l border-[oklch(1_0_0/12%)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
            )}
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduceMotion ? 0.15 : 0.22, ease: "easeOut" }}
          >
            <header className="flex items-start gap-3 border-b border-[var(--hairline)] px-4 py-4">
              <Avatar className="size-11 border border-[var(--hairline)]">
                <AvatarImage src={peerAvatarUrl ?? undefined} />
                <AvatarFallback>
                  {peerName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h2
                  id={titleId}
                  className="text-base font-semibold text-[var(--text-primary)]"
                >
                  {peerName}&apos;s last 24 hours
                </h2>
                <PeerCountryLine country={peerCountry} className="mt-0.5" />
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  Tracks Syncdify saw {peerName} play since {windowLabel}
                </p>
              </div>
              <Button
                ref={closeRef}
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 rounded-full"
                aria-label="Close panel"
                onClick={onClose}
              >
                <X className="size-5" />
              </Button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              {loading ? (
                <ul className="space-y-3" aria-busy="true">
                  {[0, 1, 2, 3].map((i) => (
                    <li
                      key={i}
                      className="h-24 animate-pulse rounded-lg bg-[var(--surface-raised)]"
                    />
                  ))}
                </ul>
              ) : error ? (
                <motion.div
                  className="py-8 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="text-sm text-[var(--text-secondary)]">
                    Couldn&apos;t load recent plays.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3"
                    onClick={() => void load(null, false)}
                  >
                    Retry
                  </Button>
                </motion.div>
              ) : data && !data.visible ? (
                <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                  This listener keeps their recent plays private.
                </p>
              ) : data && data.items.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                  Nothing captured in the past 24 hours. Check back after{" "}
                  {peerName} listens to something.
                </p>
              ) : (
                <ul className="space-y-3">
                  {data?.items.map((item) => (
                    <li key={`${item.trackId}-${item.lastSeenAt}`}>
                      <ListeningFeedRow
                        item={item}
                        connectionId={connectionId}
                        reactionsEnabled={data?.visible ?? false}
                        reactionsDegraded={reactionsDegraded}
                        myReactions={
                          myReactionsByTrack.get(item.trackId) ?? EMPTY_REACTIONS
                        }
                        onPutMeOn={(text) => onMention(text)}
                        onMention={(row) =>
                          onMention(mentionInChatText(row))
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
              {moreCursor && data?.visible ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-3 w-full"
                  disabled={loadingMore}
                  onClick={() => void load(moreCursor, true)}
                >
                  {loadingMore ? "Loading…" : "Show more"}
                </Button>
              ) : null}
            </div>

            <footer className="border-t border-[var(--hairline)] px-4 py-3">
              <SpotifyPoweredFooter />
              <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                Only the past 24 hours are shown.
              </p>
            </footer>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}