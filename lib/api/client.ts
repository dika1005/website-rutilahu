import { z } from "zod";
import type { ApiSuccess, PaginatedResponse, RequestOptions } from "@/types/api";
import { API_BASE_URL } from "./endpoints";
import { ApiError } from "./error";
import { sessionStore } from "./session";

type QueryValue = string | number | boolean | null | undefined;
type ApiRequestOptions = RequestOptions & {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: Record<string, QueryValue>;
  body?: unknown;
  auth?: boolean;
};

const paginationSchema = z.object({ page: z.number(), limit: z.number(), total: z.number(), totalPages: z.number() });
const successSchema = z.object({ success: z.literal(true), message: z.string(), data: z.unknown(), meta: paginationSchema.optional() });
const failureSchema = z.object({
  success: z.literal(false), message: z.string(),
  error: z.object({ code: z.string(), details: z.array(z.object({ field: z.string(), message: z.string() })).optional() }),
});

export function buildApiUrl(path: string, query?: ApiRequestOptions["query"]) {
  if (!path.startsWith("/") || path.startsWith("//") || /[?#]/.test(path)) {
    throw new TypeError("Endpoint harus berupa path API tanpa query.");
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return `${API_BASE_URL}${path}${search ? `?${search}` : ""}`;
}

async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiSuccess<T>> {
  const url = buildApiUrl(path, options.query);
  const token = options.auth === false ? null : sessionStore.getSnapshot().token;
  const headers = new Headers({ Accept: "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const multipart = options.body instanceof FormData;
  if (options.body !== undefined && !multipart) headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET", headers, cache: "no-store", credentials: "same-origin",
      signal: options.signal,
      body: options.body === undefined ? undefined : multipart ? options.body as FormData : JSON.stringify(options.body),
    });
  } catch (cause) {
    if (options.signal?.aborted) throw cause;
    throw new ApiError("Server tidak terhubung. Periksa koneksi lalu coba lagi.", { status: 0, code: "NETWORK_ERROR", cause });
  }
  if (response.status === 401 && token) sessionStore.clear(token);
  if (response.status === 204) return { success: true, message: "Berhasil.", data: undefined as T };
  let body: unknown;
  try { body = await response.json(); }
  catch (cause) {
    if (options.signal?.aborted) throw cause;
    throw new ApiError("Respons server tidak valid. Silakan coba lagi.", { status: response.status, code: "INVALID_RESPONSE" });
  }
  if (!response.ok) {
    const failure = failureSchema.safeParse(body);
    throw new ApiError(failure.success ? failure.data.message : "Permintaan gagal. Silakan coba lagi.", {
      status: response.status, code: failure.success ? failure.data.error.code : "HTTP_ERROR",
      details: failure.success ? failure.data.error.details : undefined,
    });
  }
  const parsed = successSchema.safeParse(body);
  if (!parsed.success || !Object.hasOwn(body as object, "data")) {
    throw new ApiError("Format respons API tidak sesuai. Hubungi pengelola.", { status: response.status, code: "INVALID_RESPONSE" });
  }
  return parsed.data as ApiSuccess<T>;
}

async function list<T>(path: string, options?: ApiRequestOptions): Promise<PaginatedResponse<T>> {
  const response = await request<T[]>(path, options);
  if (!response.meta || !Array.isArray(response.data)) {
    throw new ApiError("Metadata paginasi tidak tersedia. Hubungi pengelola.", { status: 200, code: "INVALID_RESPONSE" });
  }
  return response as PaginatedResponse<T>;
}

async function download(path: string, options: RequestOptions = {}): Promise<Blob> {
  const token = sessionStore.getSnapshot().token;
  let response: Response;
  try {
    response = await fetch(buildApiUrl(path), {
      headers: { Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      cache: "no-store", credentials: "same-origin", signal: options.signal,
    });
  } catch (cause) {
    if (options.signal?.aborted) throw cause;
    throw new ApiError("Unduhan gagal. Periksa koneksi lalu coba lagi.", { status: 0, code: "NETWORK_ERROR", cause });
  }
  if (response.status === 401 && token) sessionStore.clear(token);
  if (!response.ok) {
    const parsed = failureSchema.safeParse(await response.json().catch(() => null));
    throw new ApiError(parsed.success ? parsed.data.message : "File belum dapat diunduh. Coba lagi.", {
      status: response.status, code: parsed.success ? parsed.data.error.code : "HTTP_ERROR",
    });
  }
  if (!response.headers.get("content-type")?.startsWith("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) {
    throw new ApiError("Format file dari server tidak sesuai.", { status: response.status, code: "INVALID_RESPONSE" });
  }
  return response.blob();
}

export const apiClient = { request, list, download };
