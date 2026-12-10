import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/error";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => failureCount < 1 && error instanceof ApiError && error.retryable,
        refetchOnWindowFocus: true,
      },
      mutations: { retry: false },
    },
  });
}
