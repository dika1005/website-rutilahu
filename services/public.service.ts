import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { ProgramInfo, PublicDistrictStats, PublicPeriod, PublicSummary } from "@/types/public";

export const publicService = {
  summary: (period: PublicPeriod = {}, options?: RequestOptions) =>
    apiClient.request<PublicSummary>(endpoints.public.summary, { ...options, query: period, auth: false }),
  districts: (period: PublicPeriod = {}, options?: RequestOptions) =>
    apiClient.request<PublicDistrictStats>(endpoints.public.districts, { ...options, query: period, auth: false }),
  programInfo: (options?: RequestOptions) =>
    apiClient.request<ProgramInfo>(endpoints.public.programInfo, { ...options, auth: false }),
};
