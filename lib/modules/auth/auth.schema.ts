import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(150).pipe(z.email("Email tidak valid.")),
  password: z.string().min(1, "Password wajib diisi.").max(1024, "Password terlalu panjang."),
});

export type LoginInput = z.infer<typeof loginSchema>;
