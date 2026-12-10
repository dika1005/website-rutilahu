"use client";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { sessionStore } from "@/lib/api/session";
import { houseService } from "@/services/house.service";
import type { QuerySettings } from "@/types/api";
import type { CorrectionInput, HouseFilters } from "@/types/house";
import { useApiSession } from "./use-api-session";

export function useHouses(filters: HouseFilters | null, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.houses.list(session.scope, filters),
    queryFn: filters === null ? skipToken : ({ signal }) => houseService.list(filters, { signal }),
    enabled: filters !== null && session.isAuthenticated && settings.enabled !== false,
  });
}

export function useHouse(id: number | null, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.houses.detail(session.scope, id),
    queryFn: id === null ? skipToken : ({ signal }) => houseService.detail(id, { signal }),
    enabled: id !== null && session.isAuthenticated && settings.enabled !== false,
  });
}

export function useCorrectHouse() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CorrectionInput }) => houseService.correct(id, input),
    onSuccess: async (response, { id }) => {
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      await client.cancelQueries({ queryKey: queryKeys.houses.detail(session.scope, id) });
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      client.setQueryData(queryKeys.houses.detail(session.scope, id), response);
      await client.invalidateQueries({ queryKey: queryKeys.houses.lists(session.scope) });
    },
  });
}
