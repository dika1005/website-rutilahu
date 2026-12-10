"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/error";
import { sessionStore } from "@/lib/api/session";
import { queryKeys } from "@/lib/query/keys";
import { authService } from "@/services/auth.service";
import type { LoginInput } from "@/types/auth";
import type { QuerySettings } from "@/types/api";
import { useApiSession } from "./use-api-session";

export function useCurrentUser(settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.me(session.scope),
    queryFn: ({ signal }) => authService.me({ signal }),
    enabled: session.isAuthenticated && settings.enabled !== false,
    staleTime: 0,
  });
}

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    gcTime: 0,
    onSuccess: async response => {
      await client.cancelQueries({ queryKey: queryKeys.private });
      client.removeQueries({ queryKey: queryKeys.private });
      sessionStore.setToken(response.data.token);
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const token = sessionStore.getSnapshot().token;
      try { await authService.logout(); }
      catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error; }
      return token;
    },
    onSuccess: token => { if (token) sessionStore.clear(token); },
  });
}
