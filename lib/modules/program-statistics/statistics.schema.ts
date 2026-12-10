import { z } from "zod";
const count = z.number().int().min(0).max(2147483647);
export const yearSchema = z.coerce.number().int().min(2000).max(2100);
const counts = { total_rtlh: count, kuota: count, realisasi: count };
export const statisticsSchema = z.object({
  ...counts, sumber: z.string().trim().min(1).max(255), is_dummy: z.boolean().default(false),
  per_kecamatan: z.array(z.object({ kecamatan: z.string().trim().min(1).max(100), ...counts }).strict()).min(1).max(100),
}).strict().superRefine((v, ctx) => {
  if (new Set(v.per_kecamatan.map(k => k.kecamatan.toLowerCase())).size !== v.per_kecamatan.length)
    ctx.addIssue({ code: "custom", message: "Kecamatan duplikat.", path: ["per_kecamatan"] });
  for (const field of ["total_rtlh", "kuota", "realisasi"] as const)
    if (v.per_kecamatan.reduce((s, k) => s + k[field], 0) !== v[field])
      ctx.addIssue({ code: "custom", message: "Total harus sama dengan jumlah rincian kecamatan.", path: [field] });
});
