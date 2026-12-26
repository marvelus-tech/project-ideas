"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { LinerNoteCard } from "@/components/liner-notes/liner-note-card";
import type { LinerNotesPayload } from "@/lib/liner-notes/types";
import {
  AlbumArtSquare,
  SpotifyTrackAttribution,
} from "@/components/spotify/spotify-ui";

export function LinerNotesSheet({
  open,
  onClose,
  trackId,
  trackName,
  artistName,
  albumArtUrl,
}: {
  open: boolean;
  onClose: () => void;
  trackId: string;
  trackName: string;
  artistName?: string | null;
  albumArtUrl?: string | null;
}) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<LinerNotesPayload | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !trackId) return;
    let cancelled = false;
    setLoading(true);
    void fetch(`/api/tracks/${encodeURIComponent(trackId)}/liner-notes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload: LinerNotesPayload | null) => {
        if (!cancelled) setData(payload);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, trackId]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const motionProps = reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { y: "100%" },
        animate: { y: 0 },
        exit: { y: "100%" },
        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="presentation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-[oklch(0.02_0_0/72%)]"
            aria-label="Close liner notes"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="liner-sheet-title"
            className="relative z-[1] flex max-h-[min(88dvh,36rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.25rem] border border-[var(--hairline)] bg-[var(--surface-panel)] sm:rounded-[1.25rem]"
            {...motionProps}
          >
            <motion.div className="flex items-start gap-3 border-b border-[var(--hairline)] p-4">
              <AlbumArtSquare src={albumArtUrl} sizeClass="size-14" />
              <div className="min-w-0 flex-1">
                <h2
                  id="liner-sheet-title"
                  className="truncate text-base font-semibold"
                >
                  {trackName}
                </h2>
                {artistName ? (
                  <p className="truncate text-sm text-[var(--text-secondary)]">
                    {artistName}
                  </p>
                ) : null}
                <SpotifyTrackAttribution trackId={trackId} className="mt-1" />
              </div>
              <button
                type="button"
                className="text-sync-label-ui text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                onClick={onClose}
              >
                Close <span aria-hidden>✕</span>
              </button>
            </motion.div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <p className="text-sync-label-tech mb-3 text-[var(--text-muted)]">
                Live liner notes
              </p>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-20 animate-pulse rounded-lg bg-[var(--surface-raised)]"
                    />
                  ))}
                </div>
              ) : data?.cards?.length ? (
                <div className="space-y-3">
                  {data.cards.map((card) => (
                    <LinerNoteCard key={card.kind} card={card} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  No liner notes for this track yet.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}