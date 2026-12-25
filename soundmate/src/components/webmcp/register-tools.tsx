"use client";

import { useEffect } from "react";

type ModelContextHost = {
  registerTool: (tool: {
    name: string;
    description: string;
    inputSchema: object;
    execute: (input: { connectionId: string }) => Promise<object>;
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
        "Open the right-side panel showing what a connected listener played on Spotify in the past 24 hours, if they chose to share it.",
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
  }, []);

  return null;
}