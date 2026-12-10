import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationParams, RequestOptions } from "@/types/api";
import type { Dataset, ProcessDatasetResult, UploadDatasetInput } from "@/types/dataset";

export const datasetService = {
  list: (params: PaginationParams = {}, options?: RequestOptions) =>
    apiClient.list<Dataset>(endpoints.datasets.list, { ...options, query: params }),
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
