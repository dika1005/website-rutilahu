"use client";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { queryPolicy } from "@/lib/query/policies";
import { publicService } from "@/services/public.service";
import type { QuerySettings } from "@/types/api";
import type { PublicPeriod } from "@/types/public";

export function usePublicSummary(period: PublicPeriod = {}, settings: QuerySettings = {}) {
  return useQuery({
    queryKey: queryKeys.public.summary(period),
    queryFn: ({ signal }) => publicService.summary(period, { signal }),
    enabled: settings.enabled,
    staleTime: queryPolicy.publicStaleTime,
  });
}

export function usePublicDistricts(period: PublicPeriod = {}, settings: QuerySettings = {}) {
  return useQuery({
    queryKey: queryKeys.public.districts(period),
    queryFn: ({ signal }) => publicService.districts(period, { signal }),
    enabled: settings.enabled,
    staleTime: queryPolicy.publicStaleTime,
  });
}

export function useProgramInfo(settings: QuerySettings = {}) {
  return useQuery({
    queryKey: queryKeys.public.programInfo,
    queryFn: ({ signal }) => publicService.programInfo({ signal }),
    enabled: settings.enabled,
    staleTime: queryPolicy.programInfoStaleTime,
  });
}
