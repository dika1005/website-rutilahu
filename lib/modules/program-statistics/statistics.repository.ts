import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { z } from "zod";
import type { statisticsSchema } from "./statistics.schema";
export const getStatistics = (tahun: number) => prisma.statistikProgram.findUnique({ where: { tahun } });
export function saveStatistics(tahun: number, input: z.infer<typeof statisticsSchema>, userId: number) {
  const data = { totalRtlh: input.total_rtlh, kuota: input.kuota, realisasi: input.realisasi,
    perKecamatan: input.per_kecamatan, sumber: input.sumber, isDummy: input.is_dummy, diperbaruiOlehId: userId };
  return prisma.statistikProgram.upsert({ where: { tahun }, create: { tahun, ...data }, update: data });
}
