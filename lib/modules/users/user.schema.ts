import { z } from "zod";
export const passwordSchema = z.string().min(12).refine(v => Buffer.byteLength(v, "utf8") <= 1024, "Password maksimal 1024 byte.");
export const createUserSchema = z.object({
  nama: z.string().trim().min(1).max(100), email: z.string().trim().toLowerCase().max(150).pipe(z.email()),
  password: passwordSchema, role: z.enum(["PETUGAS", "ADMIN"]),
}).strict();
export const updateUserSchema = createUserSchema.partial().extend({ aktif: z.boolean().optional() })
  .refine(v => Object.keys(v).length > 0, "Tidak ada perubahan.");
