import type { QueryClient } from "@tanstack/react-query";
import { sessionStore } from "@/lib/api/session";

export function subscribeSessionCache(client: QueryClient) {
  const removePreviousSession = () => {
    const { scope } = sessionStore.getSnapshot();
    client.removeQueries({ predicate: query => query.queryKey[0] === "private" && query.queryKey[1] !== scope });
  };
  removePreviousSession();
  return sessionStore.subscribe(removePreviousSession);
}
