import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ConflictError, NotFoundError } from "@/lib/core/errors";
import { hashPassword } from "@/lib/core/password";
import { userSelect } from "./user.repository";
import { createUserSchema, updateUserSchema } from "./user.schema";
import type { z } from "zod";
export async function createUser(input: z.infer<typeof createUserSchema>) {
  const { password, ...data } = input;
  return prisma.user.create({ data: { ...data, passwordHash: await hashPassword(password) }, select: userSelect });
}
export async function updateUser(id: number, input: z.infer<typeof updateUserSchema>) {
  const { password, ...changes } = input;
  const passwordHash = password ? await hashPassword(password) : undefined;
  return prisma.$transaction(async tx => {
    const user = await tx.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError();
    if (user.aktif && user.role === "ADMIN" && (changes.aktif === false || changes.role === "PETUGAS")) {
      if (await tx.user.count({ where: { role: "ADMIN", aktif: true } }) <= 1) throw new ConflictError("Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan rolenya.");
    }
    const updated = await tx.user.update({ where: { id }, data: { ...changes, passwordHash }, select: userSelect });
    if (passwordHash || changes.aktif === false) await tx.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    return updated;
  }, { isolationLevel: "Serializable" });
}
