import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { DatasetStatus } from "@/types/dataset";
export const datasetSelect = { id: true, nama: true, tahun: true, status: true, isDummy: true,
  jumlahBaris: true, jumlahBarisValid: true, jumlahBarisInvalid: true, laporanValidasi: true,
  createdAt: true, antrePada: true, prosesDimulaiPada: true, prosesSelesaiPada: true, pesanProses: true, percobaanProses: true } as const;
export function listDatasets(skip: number, take: number, status?: DatasetStatus) {
  const where = { status };
  return prisma.$transaction([prisma.dataset.findMany({ where, skip, take, orderBy: { id: "desc" }, select: datasetSelect }), prisma.dataset.count({ where })]);
}
export const getDataset = (id: number) => prisma.dataset.findUnique({ where: { id }, select: datasetSelect });
