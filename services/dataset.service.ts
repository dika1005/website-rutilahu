import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { Dataset, DatasetFilters, DatasetOverview, ProcessDatasetResult, UploadDatasetInput } from "@/types/dataset";
import type { DatasetQuality, WorkerHealth } from "@/types/dataset-research";

const listDatasets = (params: DatasetFilters = {}, options?: RequestOptions) =>
  apiClient.list<Dataset>(endpoints.datasets.list, { ...options, query: params });

export const datasetService = {
  health: (options?: RequestOptions) => apiClient.request<WorkerHealth>(endpoints.processingHealth, options),
  quality: (id: number, options?: RequestOptions) => apiClient.request<DatasetQuality>(endpoints.datasets.quality(id), options),
  template: (options?: RequestOptions) => apiClient.download(endpoints.datasets.template, options),
  export: (id: number, options?: RequestOptions) => apiClient.download(endpoints.datasets.export(id), options),
  list: listDatasets,
  async overview(options?: RequestOptions): Promise<DatasetOverview> {
    const [recent, completed, queued, processing] = await Promise.all([
      listDatasets({ limit: 5 }, options),
      listDatasets({ limit: 1, status: "SELESAI" }, options),
      listDatasets({ limit: 1, status: "MENUNGGU" }, options),
      listDatasets({ limit: 1, status: "DIPROSES" }, options),
    ]);
    return { recent: recent.data, total: recent.meta.total, completed: completed.meta.total,
      inProgress: queued.meta.total + processing.meta.total, latestCompleted: completed.data[0] ?? null };
  },
  detail: (id: number, options?: RequestOptions) =>
    apiClient.request<Dataset>(endpoints.datasets.detail(id), options),
  upload(input: UploadDatasetInput, options?: RequestOptions) {
    const form = new FormData();
    form.set("file", input.file);
    form.set("nama", input.nama);
    form.set("tahun", String(input.tahun));
    form.set("kecamatan", input.kecamatan);
    form.set("desa", input.desa);
    form.set("is_dummy", String(input.is_dummy));
    return apiClient.request<Dataset>(endpoints.datasets.list, { ...options, method: "POST", body: form });
  },
  process: (id: number, options?: RequestOptions) =>
    apiClient.request<ProcessDatasetResult>(endpoints.datasets.process(id), { ...options, method: "POST" }),
};
