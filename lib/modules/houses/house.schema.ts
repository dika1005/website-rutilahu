import { z } from "zod";
export const correctionSchema = z.object({
  kategori_koreksi: z.enum(["baik", "ringan", "sedang", "berat"]).nullable(),
  catatan: z.string().trim().max(2000).nullable(),
}).strict();
