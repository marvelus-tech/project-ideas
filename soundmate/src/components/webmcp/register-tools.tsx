"use client";

import { useEffect } from "react";

type ModelContextHost = {
  registerTool: (tool: {
    name: string;
    description: string;
    inputSchema: object;
    execute: (input: Record<string, unknown>) => Promise<object>;
  }) => void;
};

function getModelContext(): ModelContextHost | null {
  if (typeof window === "undefined") return null;
  const nav = navigator as Navigator & { modelContext?: ModelContextHost };
  if (nav.modelContext) return nav.modelContext;
  const doc = document as Document & { modelContext?: ModelContextHost };
  return doc.modelContext ?? null;
}

declare global {
  interface WindowEventMap {
    "syncdify:listening-feed-status": CustomEvent<{
      connectionId: string;
      visible: boolean;
      itemCount: number;
      reason: "ok" | "private" | "not_found" | "ended";
    }>;
  }
}

export function WebMcpRegisterTools() {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc) return;

    mc.registerTool({
      name: "syncdify_open_connection_listening_feed",
      description:
        "Open the connection listening feed: what a mutually connected listener played on Spotify in the past 24 hours, only if they opted in under Settings.",
      inputSchema: {
        type: "object",
        properties: {
          connectionId: {
            type: "string",
            description:
              "ID of an active connection (chat thread) the signed-in user is part of.",
          },
        },
        required: ["connectionId"],
      },
      execute: async ({ connectionId }) => {
        if (typeof connectionId !== "string") {
          return { error: "connectionId is required" };
        }
        const path = `/chat/${connectionId}`;
        if (
          !window.location.pathname.startsWith(path) ||
          !window.location.search.includes("panel=listening")
        ) {
          window.location.assign(`${path}?panel=listening`);
          await new Promise((r) => setTimeout(r, 800));
        } else {
          window.dispatchEvent(
            new CustomEvent("syncdify:open-listening-panel", {
              detail: { connectionId },
            }),
          );
        }

        const fetchStatus = async () => {
          const res = await fetch(`/api/connections/${connectionId}/listening`);
          if (res.status === 401) {
            return {
              opened: false,
              visible: false,
              itemCount: 0,
              reason: "signed_out" as const,
            };
          }
          if (res.status === 404) {
            return {
              opened: true,
              visible: false,
              itemCount: 0,
              reason: "not_found" as const,
            };
          }
          if (!res.ok) {
            return {
              opened: true,
              visible: false,
              itemCount: 0,
              reason: "not_found" as const,
            };
          }
          const data = await res.json();
          return {
            opened: true,
            visible: Boolean(data.visible),
            itemCount: Array.isArray(data.items) ? data.items.length : 0,
            reason: data.visible ? ("ok" as const) : ("private" as const),
          };
        };

        window.dispatchEvent(
          new CustomEvent("syncdify:open-listening-panel", {
            detail: { connectionId },
          }),
        );

        return fetchStatus();
      },
    });

    mc.registerTool({
      name: "syncdify_get_track_liner_notes",
      description:
        "Read public liner-note facts for a Spotify track (MusicBrainz / Wikipedia). Does not expose listening history.",
      inputSchema: {
        type: "object",
        properties: {
          trackId: {
            type: "string",
            description:
              "Spotify track id. When omitted, uses the signed-in listener's current Now Playing track.",
          },
        },
      },
      execute: async ({ trackId }) => {
        let resolvedId =
          typeof trackId === "string" && trackId.trim()
            ? trackId.trim()
            : null;
        if (!resolvedId) {
          const playbackRes = await fetch("/api/playback/ingest", {
            method: "POST",
          });
          if (playbackRes.ok) {
            const data = await playbackRes.json();
            resolvedId = data?.track?.id ?? data?.trackId ?? null;
          }
        }
        if (!resolvedId) {
          return {
            trackId: null,
            status: "empty",
            cards: [],
            reason: "no_track",
          };
        }
        const res = await fetch(
          `/api/tracks/${encodeURIComponent(resolvedId)}/liner-notes`,
        );
        if (res.status === 401) {
          return { error: "signed_out" };
        }
        if (!res.ok) {
          return { error: "lookup_failed", status: res.status };
        }
        const payload = await res.json();
        return {
          trackId: payload.trackId ?? resolvedId,
          status: payload.status,
          cards: payload.cards ?? [],
        };
      },
    });

    mc.registerTool({
      name: "syncdify_get_connection_reactions",
      description:
        "Read track reactions (save, fire, put me on) for an active connection's 24h listening feed. Read-only.",
      inputSchema: {
        type: "object",
        properties: {
          connectionId: { type: "string" },
        },
        required: ["connectionId"],
      },
      execute: async ({ connectionId }) => {
        if (typeof connectionId !== "string") {
          return { error: "connectionId is required" };
        }
        const res = await fetch(
          `/api/connections/${connectionId}/reactions`,
        );
        if (res.status === 401) return { error: "signed_out" };
        if (!res.ok) return { error: "fetch_failed", status: res.status };
        return res.json();
      },
    });

    mc.registerTool({
      name: "syncdify_get_personal_24h_card",
      description:
        "Read the signed-in listener's personal 24h recap (replays, era span, pulse). Never includes other users' data.",
      inputSchema: { type: "object", properties: {} },
      execute: async () => {
        const res = await fetch("/api/profile/listening/summary");
        if (res.status === 401) return { error: "signed_out" };
        if (!res.ok) return { error: "fetch_failed", status: res.status };
        return res.json();
      },
    });

    mc.registerTool({
      name: "syncdify_list_pending_matches",
      description:
        "List pending match suggestions for the signed-in listener (same track within 24h; connect window up to 72h from overlap). Read-only.",
      inputSchema: { type: "object", properties: {} },
      execute: async () => {
        const res = await fetch("/api/matches");
        if (res.status === 401) return { error: "signed_out" };
        if (!res.ok) return { error: "fetch_failed", status: res.status };
        return res.json();
      },
    });

    mc.registerTool({
      name: "syncdify_get_near_misses",
      description:
        "List anonymous near-miss match nudges (same track within 30 minutes). Read-only.",
      inputSchema: { type: "object", properties: {} },
      execute: async () => {
        const res = await fetch("/api/matches/near-misses");
        if (res.status === 401) return { error: "signed_out" };
        if (!res.ok) return { error: "fetch_failed", status: res.status };
        return res.json();
      },
    });
  }, []);

  return null;
}