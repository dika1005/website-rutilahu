import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email tidak valid.").trim().toLowerCase(),
  password: z.string().min(1, "Password wajib diisi.").max(1024, "Password terlalu panjang."),
});

export type LoginInput = z.infer<typeof loginSchema>;
