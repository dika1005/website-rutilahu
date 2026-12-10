import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { CorrectionInput, House, HouseFilters } from "@/types/house";

export const houseService = {
  list: (filters: HouseFilters, options?: RequestOptions) =>
    apiClient.list<House>(endpoints.houses.list, { ...options, query: filters }),
  detail: (id: number, options?: RequestOptions) => apiClient.request<House>(endpoints.houses.detail(id), options),
  correct: (id: number, input: CorrectionInput, options?: RequestOptions) =>
    apiClient.request<House>(endpoints.houses.correction(id), { ...options, method: "PUT", body: input }),
};
