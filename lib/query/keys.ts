import type { PaginationParams } from "@/types/api";
import type { HouseFilters } from "@/types/house";
import type { DraftFilters } from "@/types/publication";
import type { PublicPeriod } from "@/types/public";
import type { DatasetFilters } from "@/types/dataset";

const page = (params: PaginationParams) => ({ page: params.page ?? 1, limit: params.limit ?? 20 });
export const queryKeys = {
  private: ["private"] as const,
  auth: (scope: number) => ["private", scope, "auth"] as const,
  me: (scope: number) => [...queryKeys.auth(scope), "me"] as const,
  datasets: {
    all: (scope: number) => ["private", scope, "datasets"] as const,
    lists: (scope: number) => [...queryKeys.datasets.all(scope), "list"] as const,
    overview: (scope: number) => [...queryKeys.datasets.lists(scope), "overview"] as const,
    list: (scope: number, params: DatasetFilters) => [...queryKeys.datasets.lists(scope), { ...page(params), status: params.status ?? null }] as const,
    detail: (scope: number, id: number | null) => [...queryKeys.datasets.all(scope), "detail", id] as const,
    quality: (scope: number, id: number, status: string) => [...queryKeys.datasets.all(scope), "quality", id, status] as const,
  },
  processingHealth: (scope: number) => ["private", scope, "processing-health"] as const,
  houses: {
    all: (scope: number) => ["private", scope, "houses"] as const,
    lists: (scope: number) => [...queryKeys.houses.all(scope), "list"] as const,
    list: (scope: number, filters: HouseFilters | null) => [...queryKeys.houses.lists(scope), filters ? {
      ...page(filters), dataset_id: filters.dataset_id, kategori: filters.kategori ?? null, desa: filters.desa?.trim() || null,
      sort: filters.sort ?? "skor_dinas", direction: filters.direction ?? "desc",
    } : null] as const,
    detail: (scope: number, id: number | null) => [...queryKeys.houses.all(scope), "detail", id] as const,
  },
  users: {
    all: (scope: number) => ["private", scope, "users"] as const,
    list: (scope: number, params: PaginationParams) => [...queryKeys.users.all(scope), "list", page(params)] as const,
  },
  publications: {
    all: (scope: number) => ["private", scope, "publications"] as const,
    drafts: (scope: number, filters: DraftFilters) => [...queryKeys.publications.all(scope), "drafts", filters.dataset_id ?? null] as const,
  },
  programStatistics: {
    all: (scope: number) => ["private", scope, "program-statistics"] as const,
    detail: (scope: number, year: number | null) => [...queryKeys.programStatistics.all(scope), year] as const,
  },
  public: {
    all: ["public"] as const,
    summary: (period: PublicPeriod) => ["public", "summary", period.tahun ?? null] as const,
    districts: (period: PublicPeriod) => ["public", "districts", period.tahun ?? null] as const,
    programInfo: ["public", "program-info"] as const,
  },
};
