import "server-only";
import { prisma } from "@/lib/db/prisma";
export const userSelect = { id: true, nama: true, email: true, role: true, aktif: true, createdAt: true } as const;
export function listUsers(skip: number, take: number) {
  return prisma.$transaction([
    prisma.user.findMany({ skip, take, orderBy: { id: "asc" }, select: userSelect }), prisma.user.count(),
  ]);
}
