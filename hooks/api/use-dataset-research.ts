"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { datasetService } from "@/services/dataset.service";
import { queryKeys } from "@/lib/query/keys";
import { sessionStore } from "@/lib/api/session";
import { ApiError, getErrorMessage } from "@/lib/api/error";
import type { Dataset } from "@/types/dataset";
import { useApiSession } from "./use-api-session";

export function useWorkerHealth() {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.processingHealth(session.scope),
    queryFn: ({ signal }) => datasetService.health({ signal }),
    enabled: session.isAuthenticated,
    refetchInterval: state => state.state.error instanceof ApiError && !state.state.error.retryable ? false : 10_000,
  });
}

export function useDatasetQuality(dataset: Dataset, enabled: boolean) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.datasets.quality(session.scope, dataset.id, dataset.status),
    queryFn: ({ signal }) => datasetService.quality(dataset.id, { signal }),
    enabled: session.isAuthenticated && enabled,
  });
}

export function useDatasetDownload() {
  const session = useApiSession();
  return useMutation({
    mutationFn: (id: number | "template") => id === "template" ? datasetService.template() : datasetService.export(id),
    onSuccess: (blob, id) => {
      if (sessionStore.getSnapshot().scope !== session.scope) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = id === "template" ? "template-rutilahu.xlsx" : `dataset-${id}-penelitian.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1_000);
      toast.success(id === "template" ? "Template diunduh. Petunjuk dan kamus kolom ada di dalam file." : "Ekspor diunduh. Gunakan sebagai data internal penelitian.");
    },
    onError: error => { if (sessionStore.getSnapshot().scope === session.scope) toast.error(getErrorMessage(error)); },
  });
}
