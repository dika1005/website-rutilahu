"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { userService } from "@/services/user.service";
import type { PaginationParams, QuerySettings } from "@/types/api";
import type { CreateUserInput, UpdateUserInput } from "@/types/user";
import { useApiSession } from "./use-api-session";

export function useUsers(params: PaginationParams = {}, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.users.list(session.scope, params),
    queryFn: ({ signal }) => userService.list(params, { signal }),
    enabled: session.isAuthenticated && settings.enabled !== false,
  });
}

export function useCreateUser() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => userService.create(input),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.users.all(session.scope) }),
  });
}

function useRefreshUsers() {
  const session = useApiSession();
  const client = useQueryClient();
  return () => Promise.all([
    client.invalidateQueries({ queryKey: queryKeys.users.all(session.scope) }),
    client.invalidateQueries({ queryKey: queryKeys.me(session.scope) }),
  ]);
}

export function useUpdateUser() {
  const refreshUsers = useRefreshUsers();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateUserInput }) => userService.update(id, input),
    onSuccess: async () => { await refreshUsers(); },
  });
}

export function useDeactivateUser() {
  const refreshUsers = useRefreshUsers();
  return useMutation({ mutationFn: (id: number) => userService.deactivate(id), onSuccess: async () => { await refreshUsers(); } });
}
