export type ValidationIssue = { field: string; message: string };

export type PaginationParams = { page?: number; limit?: number };
export type PaginationMeta = { page: number; limit: number; total: number; totalPages: number };

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
};

export type PaginatedResponse<T> = ApiSuccess<T[]> & { meta: PaginationMeta };
export type ApiFailure = {
  success: false;
  message: string;
  error: { code: string; details?: ValidationIssue[] };
};

export type RequestOptions = { signal?: AbortSignal };
export type QuerySettings = { enabled?: boolean };
