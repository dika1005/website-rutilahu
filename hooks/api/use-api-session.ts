"use client";
import { useSyncExternalStore } from "react";
import { sessionStore } from "@/lib/api/session";

export function useApiSession() {
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot, sessionStore.getServerSnapshot);
  return { isAuthenticated: session.token !== null, scope: session.scope };
}
