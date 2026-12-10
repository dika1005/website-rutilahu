import type { ValidationIssue } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ValidationIssue[];

  constructor(message: string, options: { status: number; code: string; details?: ValidationIssue[]; cause?: unknown }) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details ?? [];
  }

  get retryable() { return this.status === 0 || this.status >= 500; }

  fieldErrors() {
    return Object.fromEntries(this.details.map(issue => [issue.field, issue.message]));
  }
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Permintaan gagal. Silakan coba lagi.";
}
