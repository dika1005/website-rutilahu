import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/core/errors";
export async function consumeLoginAttempt(email: string) {
  const key = createHash("sha256").update(email).digest("hex");
  const now = new Date();
  await prisma.loginThrottle.upsert({ where: { key }, create: { key, attempts: 0, resetAt: new Date(now.getTime() + 900000) }, update: {} });
  await prisma.loginThrottle.updateMany({ where: { key, resetAt: { lte: now } }, data: { attempts: 0, resetAt: new Date(now.getTime() + 900000) } });
  const attempt = await prisma.loginThrottle.update({ where: { key }, data: { attempts: { increment: 1 } } });
  if (attempt.attempts > 10) throw new AppError(429, "RATE_LIMITED", "Terlalu banyak percobaan. Coba kembali dalam 15 menit.");
}
