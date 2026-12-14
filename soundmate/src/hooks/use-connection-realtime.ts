"use client";

import { useEffect } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { SupabaseClient } from "@supabase/supabase-js";

type MessageRow = {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export function useConnectionRealtime(
  connectionId: string | undefined,
  onMessage: (message: MessageRow) => void,
) {
  useEffect(() => {
    if (!connectionId) return;

    const sb = createBrowserSupabase();
    if (!sb) return;

    let channel: ReturnType<SupabaseClient["channel"]> | null = null;
    let cancelled = false;

    async function start(client: SupabaseClient) {
      const tokenRes = await fetch("/api/realtime/session");
      if (!tokenRes.ok || cancelled) return;
      const tokens = await tokenRes.json();
      if (!tokens.access_token || cancelled) return;

      await client.auth.setSession({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token ?? "",
      });

      channel = client
        .channel(`messages:${connectionId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `connection_id=eq.${connectionId}`,
          },
          (payload) => {
            const row = payload.new as MessageRow;
            if (row?.id) onMessage(row);
          },
        )
        .subscribe();
    }

    void start(sb);

    return () => {
      cancelled = true;
      if (channel) sb.removeChannel(channel);
    };
  }, [connectionId, onMessage]);
}