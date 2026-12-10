import "server-only";
import { prisma } from "@/lib/db/prisma";
export function listDrafts(datasetId?: number) {
  return prisma.publikasi.findMany({ where: { status: "DRAFT", datasetId }, orderBy: { id: "desc" }, take: 100 });
}
