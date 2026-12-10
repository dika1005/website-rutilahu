"use client";
import { useSyncExternalStore } from "react";
import { sessionStore } from "@/lib/api/session";
const subscribeHydration = () => () => {};

export function useApiSession() {
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot, sessionStore.getServerSnapshot);
  const isReady = useSyncExternalStore(subscribeHydration, () => true, () => false);
  return { isAuthenticated: session.token !== null, scope: session.scope, isReady };
}
