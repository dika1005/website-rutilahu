import "server-only";

import type { ValidationIssue } from "@/types/api";
export type { ValidationIssue } from "@/types/api";

export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: ValidationIssue[],
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Permintaan tidak valid.") { super(400, "BAD_REQUEST", message); }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Silakan login kembali.") { super(401, "UNAUTHORIZED", message); }
}

export class ForbiddenError extends AppError {
  constructor(message = "Anda tidak memiliki akses.") { super(403, "FORBIDDEN", message); }
}

export class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan.") { super(404, "NOT_FOUND", message); }
}

export class ConflictError extends AppError {
  constructor(message = "Data sudah ada atau sedang digunakan.") { super(409, "CONFLICT", message); }
}

export class ValidationError extends AppError {
  constructor(details: ValidationIssue[]) {
    super(422, "VALIDATION_ERROR", "Data yang dikirim tidak valid.", details);
  }
}

export class NotImplementedError extends AppError {
  constructor(message = "Endpoint ini belum tersedia.") {
    super(501, "NOT_IMPLEMENTED", message);
  }
}
