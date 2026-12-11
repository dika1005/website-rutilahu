import "server-only";
import { prisma } from "@/lib/db/prisma";

export const workerHeartbeatInterval = 10_000;
export const workerHeartbeatMaxAge = 45_000;

export async function readWorkerHealth() {
  const now = new Date();
  const [active, latest] = await prisma.$transaction([
    prisma.workerHeartbeat.count({ where: { stoppedAt: null, lastSeenAt: { gte: new Date(now.getTime() - workerHeartbeatMaxAge) } } }),
    prisma.workerHeartbeat.findFirst({ orderBy: { lastSeenAt: "desc" }, select: { lastSeenAt: true } }),
  ]);
  return { status: active > 0 ? "ACTIVE" as const : "UNAVAILABLE" as const, checkedAt: now.toISOString(), lastSeenAt: latest?.lastSeenAt.toISOString() ?? null };
}
