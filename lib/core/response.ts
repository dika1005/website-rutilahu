import "server-only";
import { NextResponse } from "next/server";
import type { ValidationIssue } from "@/lib/core/errors";
import type { PaginationMeta } from "@/lib/core/pagination";

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
};

export type ApiFailure = {
  success: false;
  message: string;
  error: { code: string; details?: ValidationIssue[] };
};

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
