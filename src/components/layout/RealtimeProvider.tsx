"use client";

import { createContext, ReactNode, useContext, useMemo } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { adminKeys } from "@/hooks/useAdmin";
import { useCurrentUser } from "@/hooks/useAuth";
import { createBatcher, useRealtime } from "@/lib/realtime";

// Which admin data each live topic refreshes (query keys start with ["admin", name]).
const TOPIC_KEYS: Record<string, string[]> = {
  users: ["users"],
  stats: ["stats", "revenue-trend", "users-chart"],
  subscriptions: ["subscriptions"],
  products: ["products"],
  categories: ["categories"],
  refresh: ["refresh"],
  messages: ["messages"],
  activity: ["recent-activity"],
};

const LiveContext = createContext(false);

/** True while the live connection is up (shown as "Live" in the header). */
export function useLiveConnected() {
  return useContext(LiveContext);
}

/**
 * Live admin dashboard: new sign-ups, payments, contact messages and data
 * updates refresh the matching tables and numbers straight away.
 */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();

  const refetch = useMemo(
    () =>
      createBatcher((topics) => {
        const names = new Set([...topics].flatMap((t) => TOPIC_KEYS[t] ?? []));
        for (const name of names) queryClient.invalidateQueries({ queryKey: [...adminKeys.all, name] });
      }, 600),
    [queryClient],
  );

  const connected = useRealtime(user?.role === "admin", (event) => {
    refetch(event.topics);
    if (event.action === "contact_message") {
      toast.info("New message from the Contact page", {
        action: { label: "Open", onClick: () => window.location.assign("/messages") },
      });
    }
    if (event.action === "signup") toast.success("A new user just signed up");
    if (event.action === "payment_received") toast.success("New payment received");
    if (event.action === "data_refreshed") toast.success("Product data update finished");
  });

  return <LiveContext.Provider value={connected}>{children}</LiveContext.Provider>;
}

export function LiveBadge() {
  const live = useLiveConnected();
  return (
    <Link
      href="/data-refresh"
      title={live ? "Live: tables and numbers update by themselves" : "Reconnecting to live updates…"}
      className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${
        live ? "border-[#05DF72]/40 bg-[#05DF72]/10 text-[#05DF72]" : "border-white/15 bg-white/5 text-gray-400"
      }`}
    >
      <span className={`size-2 rounded-full ${live ? "animate-pulse bg-[#05DF72]" : "bg-gray-500"}`} />
      {live ? "Live" : "Offline"}
    </Link>
  );
}
