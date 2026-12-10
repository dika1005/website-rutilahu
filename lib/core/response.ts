import "server-only";
import { NextResponse } from "next/server";
import type { ApiSuccess, ApiFailure, PaginationMeta, ValidationIssue } from "@/types/api";
export type { ApiSuccess, ApiFailure } from "@/types/api";

export function successResponse<T>(
  data: T,
  options: { status?: 200 | 201 | 202; message?: string; meta?: PaginationMeta } = {},
) {
  return NextResponse.json<ApiSuccess<T>>({
    success: true,
    message: options.message ?? "Berhasil.",
    data,
    ...(options.meta ? { meta: options.meta } : {}),
  }, { status: options.status ?? 200, headers: { "Cache-Control": "no-store" } });
}

export function errorResponse(status: number, code: string, message: string, details?: ValidationIssue[]) {
  return NextResponse.json<ApiFailure>({
    success: false,
    message,
    error: { code, ...(details ? { details } : {}) },
  }, { status, headers: {
    "Cache-Control": "no-store",
    ...(status === 401 ? { "WWW-Authenticate": "Bearer" } : {}),
  } });
}

export function noContentResponse() {
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
