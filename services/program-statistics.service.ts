import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { ProgramStatistics, SaveProgramStatisticsInput } from "@/types/program-statistics";

export const programStatisticsService = {
  detail: (year: number, options?: RequestOptions) =>
    apiClient.request<ProgramStatistics>(endpoints.programStatistics(year), options),
  save: (year: number, input: SaveProgramStatisticsInput, options?: RequestOptions) =>
    apiClient.request<ProgramStatistics>(endpoints.programStatistics(year), { ...options, method: "PUT", body: input }),
};
