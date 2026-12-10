import "server-only";
import { z } from "zod";

const integerQuery = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.number().int().positive());
const paginationSchema = z.object({
  page: integerQuery.pipe(z.number().max(1_000_000)).default(1),
  limit: integerQuery.pipe(z.number().max(100)).default(20),
});

import type { PaginationMeta } from "@/types/api";
export type { PaginationMeta } from "@/types/api";

export function parsePagination(params: URLSearchParams) {
  const { page, limit } = paginationSchema.parse({
    page: params.get("page") ?? undefined,
    limit: params.get("limit") ?? undefined,
  });
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

export function paginationMeta(total: number, pagination: { page: number; limit: number }): PaginationMeta {
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pagination.page) ||
      pagination.page < 1 || !Number.isSafeInteger(pagination.limit) || pagination.limit < 1) {
    throw new RangeError("Parameter paginasi tidak valid.");
  }
  return { page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) };
}
