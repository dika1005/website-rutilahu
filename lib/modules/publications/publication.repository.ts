import "server-only";
import { prisma } from "@/lib/db/prisma";
export function listDrafts(datasetId?: number) {
  return prisma.publikasi.findMany({ where: { status: "DRAFT", datasetId }, orderBy: { id: "desc" }, take: 100 });
}
export async function listPublicationOverview() {
  const [publications, datasets] = await prisma.$transaction([
    prisma.publikasi.findMany({ orderBy: { id: "desc" }, take: 100 }),
    prisma.dataset.findMany({ where: { status: "SELESAI" }, orderBy: { id: "desc" }, take: 100, select: { id: true, nama: true, tahun: true, isDummy: true } }),
  ]);
  return { publications, datasets };
}
