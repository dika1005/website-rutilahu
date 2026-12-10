import "server-only";
import { z } from "zod";
import { AppError, BadRequestError } from "@/lib/core/errors";

export const positiveIdSchema = z.string().regex(/^[1-9]\d*$/, "ID harus berupa bilangan bulat positif.")
  .transform(Number).pipe(z.number().int().positive().max(2147483647));

export function parseId(value: string) {
  return positiveIdSchema.parse(value);
}

export async function parseJsonBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type application/json.");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new BadRequestError("Body harus berupa JSON yang valid.");
  }
  return schema.parseAsync(body);
}
