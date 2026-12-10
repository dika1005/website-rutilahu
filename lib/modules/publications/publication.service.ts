import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ConflictError, NotFoundError } from "@/lib/core/errors";
import { publicSnapshot } from "./privacy";
export async function createDraft(datasetId: number) {
  return prisma.$transaction(async tx => {
    const dataset = await tx.dataset.findUnique({ where: { id: datasetId } });
    if (!dataset) throw new NotFoundError();
    if (dataset.status !== "SELESAI") throw new ConflictError("Dataset belum selesai diproses.");
    const stats = await tx.statistikProgram.findUnique({ where: { tahun: dataset.tahun } });
    if (!stats) throw new ConflictError("Isi statistik resmi tahun dataset terlebih dahulu.");
    const snapshot = publicSnapshot({ total_rtlh: stats.totalRtlh, kuota: stats.kuota, realisasi: stats.realisasi,
      per_kecamatan: stats.perKecamatan, sumber: stats.sumber, is_dummy: stats.isDummy });
    return tx.publikasi.create({ data: { datasetId, tahun: dataset.tahun, data: snapshot, isDummy: dataset.isDummy || stats.isDummy } });
  }, { isolationLevel: "Serializable" });
}
export async function approvePublication(id: number, userId: number) {
  return prisma.$transaction(async tx => {
    const draft = await tx.publikasi.findUnique({ where: { id } });
    if (!draft) throw new NotFoundError();
    if (draft.status === "DISETUJUI" && draft.tahunAktif === draft.tahun) return draft;
    if (draft.status !== "DRAFT") throw new ConflictError("Buat draft baru untuk versi yang sudah ditarik.");
    const { publicSnapshotSchema } = await import("./publication.schema");
    publicSnapshotSchema.parse(draft.data);
    const now = new Date();
    await tx.publikasi.updateMany({ where: { tahunAktif: draft.tahun },
      data: { tahunAktif: null, status: "DITARIK", ditarikPada: now, ditarikOlehId: userId } });
    return tx.publikasi.update({ where: { id }, data: { tahunAktif: draft.tahun, status: "DISETUJUI", disetujuiOlehId: userId, disetujuiPada: now } });
  }, { isolationLevel: "Serializable" });
}
export async function unpublish(id: number, userId: number) {
  return prisma.$transaction(async tx => {
    const pub = await tx.publikasi.findUnique({ where: { id } });
    if (!pub) throw new NotFoundError();
    if (pub.status === "DITARIK") return pub;
    if (pub.status !== "DISETUJUI") throw new ConflictError("Publikasi belum disetujui.");
    return tx.publikasi.update({ where: { id }, data: { status: "DITARIK", tahunAktif: null, ditarikPada: new Date(), ditarikOlehId: userId } });
  }, { isolationLevel: "Serializable" });
}
