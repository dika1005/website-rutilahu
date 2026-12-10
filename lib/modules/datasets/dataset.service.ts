import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { AppError, BadRequestError, ConflictError, NotFoundError } from "@/lib/core/errors";
import { parseExcel } from "./excel";
import { uploadMetadataSchema } from "./dataset.schema";
import { datasetSelect } from "./dataset.repository";
import { scoringConfig } from "./scoring";
export async function uploadDataset(request: Request, userId: number) {
  const length = Number(request.headers.get("content-length"));
  if (length > 6 * 1024 * 1024) throw new AppError(413, "PAYLOAD_TOO_LARGE", "Batas unggahan 5 MB.");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;"))
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan multipart/form-data.");
  const reader = request.body?.getReader();
  if (!reader) throw new BadRequestError("Body unggahan kosong.");
  const chunks: Uint8Array[] = [];
  let received = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      received += chunk.value.byteLength;
      if (received > 6 * 1024 * 1024) {
        await reader.cancel();
        throw new AppError(413, "PAYLOAD_TOO_LARGE", "Batas unggahan 5 MB.");
      }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  let form: FormData;
  try { form = await new Response(Buffer.concat(chunks), { headers: request.headers }).formData(); }
  catch { throw new BadRequestError("Form unggahan tidak valid."); }
  const meta = uploadMetadataSchema.parse(Object.fromEntries([...form.entries()].filter(([k]) => k !== "file")));
  const file = form.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx")) throw new BadRequestError("Unggah file .xlsx pada field file.");
  if (!file.size || file.size > 5 * 1024 * 1024) throw new AppError(413, "PAYLOAD_TOO_LARGE", "Ukuran file harus 1 byte sampai 5 MB.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = await parseExcel(buffer);
  return prisma.$transaction(async tx => {
    const dataset = await tx.dataset.create({ data: {
      nama: meta.nama, tahun: meta.tahun, namaFile: "unggahan.xlsx", ukuranFileBytes: buffer.length,
      checksumSha256: createHash("sha256").update(buffer).digest("hex"), isDummy: meta.is_dummy,
      jumlahBaris: parsed.total, jumlahBarisValid: parsed.rows.length, jumlahBarisInvalid: parsed.invalid,
      laporanValidasi: { errors: parsed.errors, warnings: parsed.warnings, truncated: parsed.invalid > parsed.errors.length },
      diunggahOlehId: userId,
    } });
    if (parsed.rows.length) await tx.rumah.createMany({ data: parsed.rows.map(row => ({ ...row, datasetId: dataset.id, kecamatan: meta.kecamatan, desa: meta.desa })) });
    return tx.dataset.findUniqueOrThrow({ where: { id: dataset.id }, select: datasetSelect });
  }, { timeout: 30000 });
}
export async function enqueueDataset(id: number) {
  const dataset = await prisma.dataset.findUnique({ where: { id } });
  if (!dataset) throw new NotFoundError();
  if (["MENUNGGU", "DIPROSES"].includes(dataset.status)) return { id, status: dataset.status };
  if (dataset.status === "SELESAI") throw new ConflictError("Dataset sudah selesai; unggah dataset baru untuk revisi.");
  if (!dataset.jumlahBarisValid || dataset.jumlahBarisInvalid) throw new ConflictError("Perbaiki semua baris tidak valid dan unggah kembali.");
  const updated = await prisma.dataset.updateMany({ where: { id, status: { in: ["DIUNGGAH", "GAGAL"] } },
    data: { status: "MENUNGGU", antrePada: new Date(), prosesId: null, heartbeatPada: null,
      prosesDimulaiPada: null, prosesSelesaiPada: null, pesanProses: null, konfigurasiPenilaian: scoringConfig } });
  if (!updated.count) throw new ConflictError("Status dataset berubah; periksa kembali.");
  return { id, status: "MENUNGGU" };
}
