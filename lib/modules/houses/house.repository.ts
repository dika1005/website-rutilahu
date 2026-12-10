import "server-only";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
export const getHouse = (id: number) => prisma.rumah.findUnique({ where: { id }, include: { koreksi: true, dataset: { select: { tahun: true, status: true } } } });
export function findHouses(where: Prisma.RumahWhereInput, skip: number, take: number) {
  return prisma.$transaction([prisma.rumah.findMany({ where, skip, take, include: { koreksi: true }, orderBy: [{ skorDinas: "desc" }, { id: "asc" }] }), prisma.rumah.count({ where })]);
}
