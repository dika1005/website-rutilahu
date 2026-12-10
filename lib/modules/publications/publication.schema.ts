import { z } from "zod";
const safeCount = z.union([z.number().int().nonnegative().refine(v => v === 0 || v >= 5), z.literal("<5")]);
export const draftSchema = z.object({ dataset_id: z.number().int().positive().max(2147483647) }).strict();
export const publicSnapshotSchema = z.object({
  summary: z.object({ total_rtlh: safeCount,
    kuota: safeCount,
    realisasi: safeCount }).strict(),
  perKecamatan: z.array(z.object({ kecamatan: z.string(),
    total_rtlh: safeCount,
    kuota: safeCount,
    realisasi: safeCount }).strict()),
  cakupan: z.literal("Kabupaten Kuningan"),
}).strict();
