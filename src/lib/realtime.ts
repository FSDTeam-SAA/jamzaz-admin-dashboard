"use client";

/**
 * Socket.IO connection to the API for live updates.
 *
 * The server only says *what* changed ({ topics, action }); the page then
 * refetches that data with TanStack Query, so every number still comes from
 * the normal API. Connects only while the user is logged in (the access-token
 * cookie authenticates it). When that token has expired, one API call lets the
 * axios interceptor refresh it, then the socket reconnects.
 */

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

import api, { API_BASE_URL } from "@/lib/api";

export interface RealtimeEvent {
  topics: string[];
  action: string;
  at: string;
}

const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, "");
const MAX_AUTH_RETRIES = 3;

export function useRealtime(enabled: boolean, onChange: (event: RealtimeEvent) => void) {
  const handler = useRef(onChange);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    handler.current = onChange;
  });

  useEffect(() => {
    if (!enabled) return;
    let authRetries = 0;
    let stopped = false;
    const socket: Socket = io(SOCKET_URL, { withCredentials: true, transports: ["websocket", "polling"] });

    socket.on("connect", () => {
      authRetries = 0;
      setConnected(true);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("changed", (event: RealtimeEvent) => handler.current(event));
    socket.on("connect_error", async (error) => {
      setConnected(false);
      if (error.message !== "UNAUTHORIZED" || authRetries >= MAX_AUTH_RETRIES) return;
      authRetries += 1;
      try {
        await api.get("/auth/me"); // refreshes the access cookie if it expired
      } catch {
        return; // logged out: AuthGuard takes over
      }
      if (!stopped) setTimeout(() => socket.connect(), 500 * authRetries);
    });

    return () => {
      stopped = true;
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [enabled]);

  return connected;
}

/** Collects calls for a short moment and runs each key once (many events → one refetch). */
export function createBatcher(run: (keys: Set<string>) => void, waitMs = 400) {
  let pending = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (keys: string[]) => {
    keys.forEach((k) => pending.add(k));
    if (timer) return;
    timer = setTimeout(() => {
      const batch = pending;
      pending = new Set();
      timer = null;
      run(batch);
    }, waitMs);
  };
}
