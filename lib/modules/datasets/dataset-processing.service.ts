import "server-only";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { prisma } from "@/lib/db/prisma";
import { calculateScore, scoringConfig } from "./scoring";
export async function processNextDataset(datasetId?: number) {
  const now = new Date();
  await prisma.dataset.updateMany({ where: { id: datasetId, status: "DIPROSES", heartbeatPada: { lt: new Date(now.getTime() - 300000) } },
    data: { status: "GAGAL", pesanProses: "Worker tidak merespons; proses dapat dicoba kembali.", prosesSelesaiPada: now, prosesId: null } });
  const job = await prisma.dataset.findFirst({ where: { id: datasetId, status: "MENUNGGU" }, orderBy: [{ antrePada: "asc" }, { id: "asc" }] });
  if (!job) return false;
  const prosesId = randomUUID();
  const claim = await prisma.dataset.updateMany({ where: { id: job.id, status: "MENUNGGU" }, data: {
    status: "DIPROSES", prosesId, prosesDimulaiPada: now, heartbeatPada: now, percobaanProses: { increment: 1 },
  } });
  if (!claim.count) return true;
  try {
    if (!isDeepStrictEqual(job.konfigurasiPenilaian, scoringConfig)) throw new Error("Konfigurasi tidak didukung.");
    const houses = await prisma.rumah.findMany({ where: { datasetId: job.id }, select: { id: true, komponenFisik: true } });
    if (houses.length !== job.jumlahBarisValid) throw new Error("Jumlah baris tidak konsisten.");
    const scores = houses.map(h => ({ id: h.id, ...calculateScore(h.komponenFisik) }));
    await prisma.$transaction(async tx => {
      const locked = await tx.dataset.updateMany({ where: { id: job.id, status: "DIPROSES", prosesId }, data: { heartbeatPada: new Date() } });
      if (!locked.count) throw new Error("Lease hilang.");
      for (const { id, poinNonStruktur: _total, ...data } of scores) {
        void _total;
        await tx.rumah.update({ where: { id }, data });
      }
      await tx.dataset.update({ where: { id: job.id }, data: { status: "SELESAI", prosesSelesaiPada: new Date(), heartbeatPada: new Date(), pesanProses: null } });
    }, { timeout: 120000 });
  } catch {
    await prisma.dataset.updateMany({ where: { id: job.id, status: "DIPROSES", prosesId },
      data: { status: "GAGAL", prosesSelesaiPada: new Date(), pesanProses: "Pemrosesan gagal. Periksa input dan versi aturan sebelum mencoba kembali." } });
  }
  return true;
}
