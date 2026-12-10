"use client";
import { useEffect, useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "@/lib/query/client";
import { subscribeSessionCache } from "@/lib/query/session";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  useEffect(() => subscribeSessionCache(client), [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
