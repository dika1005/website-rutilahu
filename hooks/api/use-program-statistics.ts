"use client";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { sessionStore } from "@/lib/api/session";
import { programStatisticsService } from "@/services/program-statistics.service";
import type { QuerySettings } from "@/types/api";
import type { SaveProgramStatisticsInput } from "@/types/program-statistics";
import { useApiSession } from "./use-api-session";

export function useProgramStatistics(year: number | null, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.programStatistics.detail(session.scope, year),
    queryFn: year === null ? skipToken : ({ signal }) => programStatisticsService.detail(year, { signal }),
    enabled: year !== null && session.isAuthenticated && settings.enabled !== false,
  });
}

export function useSaveProgramStatistics() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ year, input }: { year: number; input: SaveProgramStatisticsInput }) => programStatisticsService.save(year, input),
    onSuccess: async (response, { year }) => {
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      await client.cancelQueries({ queryKey: queryKeys.programStatistics.detail(session.scope, year) });
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      client.setQueryData(queryKeys.programStatistics.detail(session.scope, year), response);
    },
  });
}
