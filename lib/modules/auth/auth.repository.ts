import "server-only";
import { prisma } from "@/lib/db/prisma";

export function findUserForLogin(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, nama: true, email: true, passwordHash: true, role: true, aktif: true },
  });
}

export function createSession(input: { id: string; userId: number; expiresAt: Date }) {
  return prisma.session.create({ data: input, select: { id: true, expiresAt: true } });
}

export function revokeSession(input: { id: string; userId: number }) {
  return prisma.session.updateMany({
    where: { id: input.id, userId: input.userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
