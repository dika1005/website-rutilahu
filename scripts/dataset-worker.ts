import "dotenv/config";
import { processNextDataset } from "../lib/modules/datasets/dataset-processing.service";
import { prisma } from "../lib/db/prisma";
import { randomUUID } from "node:crypto";
import { workerHeartbeatInterval } from "../lib/modules/datasets/worker-health";

const workerId = randomUUID();
let stopping = false;
process.on("SIGINT", () => { stopping = true; });
process.on("SIGTERM", () => { stopping = true; });
let heartbeat: ReturnType<typeof setInterval> | undefined;
let pendingHeartbeat: Promise<unknown> | null = null;
try {
  await prisma.workerHeartbeat.create({ data: { id: workerId, lastSeenAt: new Date() } });
  heartbeat = setInterval(() => {
    if (pendingHeartbeat) return;
    pendingHeartbeat = prisma.workerHeartbeat.update({ where: { id: workerId }, data: { lastSeenAt: new Date() } })
      .catch(() => { console.error("Worker: heartbeat belum tersimpan."); })
      .finally(() => { pendingHeartbeat = null; });
  }, workerHeartbeatInterval);
  console.info("Worker: layanan pemrosesan aktif.");
  do {
    const worked = await processNextDataset();
    if (process.argv.includes("--once")) break;
    if (!worked) await new Promise(resolve => setTimeout(resolve, 1000));
  } while (!stopping);
} catch {
  console.error("Worker: layanan berhenti karena galat. Periksa koneksi database dan migrasi.");
  process.exitCode = 1;
} finally {
  clearInterval(heartbeat);
  await pendingHeartbeat;
  try { await prisma.workerHeartbeat.updateMany({ where: { id: workerId }, data: { stoppedAt: new Date() } }); }
  catch { console.error("Worker: status berhenti belum tersimpan; heartbeat akan kedaluwarsa otomatis."); process.exitCode = 1; }
  finally { await prisma.$disconnect(); }
}
