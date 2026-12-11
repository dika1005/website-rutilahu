"use client";
import { useEffect, useRef } from "react";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { queryPolicy } from "@/lib/query/policies";
import { sessionStore } from "@/lib/api/session";
import { ApiError } from "@/lib/api/error";
import { datasetService } from "@/services/dataset.service";
import type { QuerySettings } from "@/types/api";
import type { DatasetFilters, DatasetStatus, UploadDatasetInput } from "@/types/dataset";
import { useApiSession } from "./use-api-session";

const inProgress = (status?: DatasetStatus) => status === "MENUNGGU" || status === "DIPROSES";

export function useDatasetOverview() {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.datasets.overview(session.scope),
    queryFn: ({ signal }) => datasetService.overview({ signal }),
    enabled: session.isAuthenticated,
    refetchInterval: state => {
      if (state.state.error instanceof ApiError && !state.state.error.retryable) return false;
      return state.state.data?.inProgress ? queryPolicy.datasetPollInterval : false;
    },
  });
}

export function useDatasets(params: DatasetFilters = {}, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.datasets.list(session.scope, params),
    queryFn: ({ signal }) => datasetService.list(params, { signal }),
    enabled: session.isAuthenticated && settings.enabled !== false,
    refetchInterval: state => state.state.data?.data.some(row => inProgress(row.status)) ? queryPolicy.datasetPollInterval : false,
  });
}

export function useDataset(id: number | null, settings: QuerySettings = {}) {
  const session = useApiSession();
  const client = useQueryClient();
  const previous = useRef<{ id: number | null; status?: DatasetStatus }>({ id: null });
  const query = useQuery({
    queryKey: queryKeys.datasets.detail(session.scope, id),
    queryFn: id === null ? skipToken : ({ signal }) => datasetService.detail(id, { signal }),
    enabled: id !== null && session.isAuthenticated && settings.enabled !== false,
    refetchInterval: state => {
      if (state.state.error instanceof ApiError && !state.state.error.retryable) return false;
      return inProgress(state.state.data?.data.status) ? queryPolicy.datasetPollInterval : false;
    },
  });
  const status = query.data?.data.status;
  useEffect(() => {
    if (previous.current.id === id && inProgress(previous.current.status) && (status === "SELESAI" || status === "GAGAL")) {
      void client.invalidateQueries({ queryKey: queryKeys.datasets.lists(session.scope) });
      if (status === "SELESAI") void client.invalidateQueries({ queryKey: queryKeys.houses.all(session.scope) });
    }
    previous.current = { id, status };
  }, [id, status, client, session.scope]);
  return query;
}

export function useUploadDataset() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UploadDatasetInput) => datasetService.upload(input),
    onSuccess: async response => {
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      client.setQueryData(queryKeys.datasets.detail(session.scope, response.data.id), response);
      await client.invalidateQueries({ queryKey: queryKeys.datasets.lists(session.scope) });
    },
  });
}

export function useProcessDataset() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => datasetService.process(id),
    onSuccess: async (_, id) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.datasets.detail(session.scope, id) }),
        client.invalidateQueries({ queryKey: queryKeys.datasets.lists(session.scope) }),
      ]);
    },
  });
}
