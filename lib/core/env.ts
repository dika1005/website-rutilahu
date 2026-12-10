import "server-only";
import { z } from "zod";

function readEnv<T extends z.ZodType>(schema: T): z.output<T> {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
    throw new Error(`Konfigurasi environment tidak valid: ${fields.join(", ")}`);
  }
  return result.data;
}

export function getDatabaseEnv() {
  return readEnv(z.object({
    DATABASE_HOST: z.string().trim().min(1),
    DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
    DATABASE_USER: z.string().trim().min(1),
    DATABASE_PASSWORD: z.string(),
    DATABASE_NAME: z.string().trim().min(1),
  }));
}

export function getJwtEnv() {
  return readEnv(z.object({
    JWT_SECRET: z.string().refine((value) => new TextEncoder().encode(value).length >= 32),
    JWT_ISSUER: z.string().trim().min(1).default("rutilahu-api"),
    JWT_AUDIENCE: z.string().trim().min(1).default("rutilahu-web"),
    JWT_TTL_SECONDS: z.coerce.number().int().min(60).max(86400).default(900),
  }));
}
