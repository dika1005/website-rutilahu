"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { publicationService } from "@/services/publication.service";
import type { QuerySettings } from "@/types/api";
import type { CreateDraftInput, DraftFilters } from "@/types/publication";
import { useApiSession } from "./use-api-session";

export function usePublicationDrafts(filters: DraftFilters = {}, settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: queryKeys.publications.drafts(session.scope, filters),
    queryFn: ({ signal }) => publicationService.drafts(filters, { signal }),
    enabled: session.isAuthenticated && settings.enabled !== false,
  });
}
export function usePublicationOverview(settings: QuerySettings = {}) {
  const session = useApiSession();
  return useQuery({
    queryKey: [...queryKeys.publications.all(session.scope), "overview"],
    queryFn: ({ signal }) => publicationService.overview({ signal }),
    enabled: session.isAuthenticated && settings.enabled !== false,
  });
}

export function useCreatePublicationDraft() {
  const session = useApiSession();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDraftInput) => publicationService.createDraft(input),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.publications.all(session.scope) }),
  });
}

function useRefreshPublications() {
  const session = useApiSession();
  const client = useQueryClient();
  return () => Promise.all([
    client.invalidateQueries({ queryKey: queryKeys.publications.all(session.scope) }),
    client.invalidateQueries({ queryKey: queryKeys.public.all }),
  ]);
}

export function useApprovePublication() {
  const refresh = useRefreshPublications();
  return useMutation({ mutationFn: (id: number) => publicationService.approve(id), onSuccess: async () => { await refresh(); } });
}

export function useUnpublishPublication() {
  const refresh = useRefreshPublications();
  return useMutation({ mutationFn: (id: number) => publicationService.unpublish(id), onSuccess: async () => { await refresh(); } });
}
