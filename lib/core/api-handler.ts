import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { ZodError } from "zod";
// Import the server implementation directly so route handlers also run under Bun's
// react-server condition, where next/navigation pulls in the client router context.
import { unstable_rethrow } from "next/dist/client/components/unstable-rethrow";
import { AppError } from "@/lib/core/errors";
import { errorResponse } from "@/lib/core/response";

export function handleApiError(error: unknown) {
  unstable_rethrow(error);
  if (error instanceof AppError) {
    return errorResponse(error.status, error.code, error.message, error.details);
  }
  if (error instanceof ZodError) {
    return errorResponse(422, "VALIDATION_ERROR", "Data yang dikirim tidak valid.",
      error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })));
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2034": return errorResponse(409, "CONCURRENT_UPDATE", "Data sedang berubah. Coba kembali.");
      case "P2002": return errorResponse(409, "CONFLICT", "Data sudah terdaftar.");
      case "P2003": return errorResponse(409, "CONFLICT", "Relasi data tidak valid atau masih digunakan.");
      case "P2025": return errorResponse(404, "NOT_FOUND", "Data tidak ditemukan.");
    }
  }
  // Pesan driver dan nilai input dapat mengandung kredensial atau data pribadi.
  console.error("API error", { type: error instanceof Error ? error.name : "UnknownError" });
  return errorResponse(500, "INTERNAL_SERVER_ERROR", "Terjadi kesalahan pada server.");
}

export function withApiHandler<Args extends unknown[]>(handler: (...args: Args) => Response | Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}
