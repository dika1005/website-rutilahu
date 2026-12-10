import "server-only";
import { prisma } from "@/lib/db/prisma";
export function activePublication(tahun?: number) {
  return prisma.publikasi.findFirst({ where: { status: "DISETUJUI", tahunAktif: tahun === undefined ? { not: null } : tahun },
    orderBy: { tahunAktif: "desc" }, select: { id: true, tahun: true, isDummy: true, data: true } });
}
