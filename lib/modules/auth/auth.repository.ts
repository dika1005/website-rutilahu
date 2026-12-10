import "server-only";
import { prisma } from "@/lib/db/prisma";

export function findUserForLogin(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, nama: true, email: true, passwordHash: true, role: true, aktif: true },
  });
}
