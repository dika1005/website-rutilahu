import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { CreateDraftInput, DraftFilters, Publication, PublicationOverview } from "@/types/publication";

export const publicationService = {
  overview: (options?: RequestOptions) => apiClient.request<PublicationOverview>(endpoints.publications.overview, options),
  drafts: (filters: DraftFilters = {}, options?: RequestOptions) =>
    apiClient.request<Publication[]>(endpoints.publications.drafts, { ...options, query: filters }),
  createDraft: (input: CreateDraftInput, options?: RequestOptions) =>
    apiClient.request<Publication>(endpoints.publications.drafts, { ...options, method: "POST", body: input }),
  approve: (id: number, options?: RequestOptions) =>
    apiClient.request<Publication>(endpoints.publications.approve(id), { ...options, method: "PUT" }),
  unpublish: (id: number, options?: RequestOptions) =>
    apiClient.request<Publication>(endpoints.publications.unpublish(id), { ...options, method: "PUT" }),
};
