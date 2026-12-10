import "server-only";
import ExcelJS from "exceljs";
import { randomUUID } from "node:crypto";
import { BadRequestError } from "@/lib/core/errors";
import { uploadRowSchema, type UploadRow } from "./dataset.schema";

function checkZip(buffer: Buffer) {
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0 || end + 22 > buffer.length) throw new BadRequestError("File XLSX tidak valid.");
  const count = buffer.readUInt16LE(end + 10);
  let offset = buffer.readUInt32LE(end + 16), expanded = 0;
  if (count > 1000 || count === 65535) throw new BadRequestError("Arsip Excel terlalu besar.");
  for (let n = 0; n < count; n++) {
    if (offset + 46 > end || buffer.readUInt32LE(offset) !== 0x02014b50) throw new BadRequestError("Arsip Excel tidak valid.");
    expanded += buffer.readUInt32LE(offset + 24);
    if (expanded > 32 * 1024 * 1024 || (buffer.readUInt16LE(offset + 8) & 1)) throw new BadRequestError("Isi Excel terlalu besar atau terenkripsi.");
    offset += 46 + buffer.readUInt16LE(offset + 28) + buffer.readUInt16LE(offset + 30) + buffer.readUInt16LE(offset + 32);
  }
}
function value(cell: ExcelJS.Cell): string | number | boolean | null {
  const v = cell.value;
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "string") return v.trim() || null;
  if (typeof v === "number" || typeof v === "boolean") return v;
  if (typeof v === "object" && "richText" in v) return v.richText.map(x => x.text).join("").trim() || null;
  throw new Error("Sel input tidak boleh berupa formula, tanggal, error, atau tautan.");
}
export async function parseExcel(buffer: Buffer) {
  checkZip(buffer);
  const workbook = new ExcelJS.Workbook();
  try { await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]); }
  catch { throw new BadRequestError("File Excel tidak dapat dibaca."); }
  const sheet = workbook.getWorksheet("Data CPCL") ?? workbook.worksheets[0];
  if (!sheet || sheet.rowCount > 5002 || sheet.columnCount > 100) throw new BadRequestError("Excel maksimal 5.000 baris dan 100 kolom.");
  const norm = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, "_");
  const headers = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, col) => {
    if (cell.isMerged && cell.master.address !== cell.address) return;
    const k = norm(cell.text);
    if (!k) return;
    if (headers.has(k)) throw new BadRequestError("Header duplikat.");
    headers.set(k, col);
  });
  const legacy = headers.get("jenis_kelamin") === 2 && sheet.getCell("M2").text === "Kolom & Balok";
  if (legacy && ["J2", "K2", "L2", "P2"].some((ref, i) => sheet.getCell(ref).text !== ["Penutup Atap Terluas", "Dinding Terluas", "Lantai Terluas", "Kecukupan Ruang"][i]))
    throw new BadRequestError("Kolom template CPCL tidak sesuai.");
  if (!legacy && ["atap", "dinding", "lantai", "kolom_balok", "kecukupan_ruang"].some(k => !headers.has(k)))
    throw new BadRequestError("Kolom wajib: atap, dinding, lantai, kolom_balok, kecukupan_ruang.");
  const rows: UploadRow[] = [], errors: { row: number; field: string; message: string }[] = [];
  const codes = new Set<string>(); let invalid = 0;
  const old: Record<string, number> = { desil: 3, pekerjaan: 4, penghasilan: 5, luas_bangunan: 6, kepemilikan: 7, legalitas_lahan: 8,
    atap: 10, dinding: 11, lantai: 12, kolom_balok: 13, kecukupan_ruang: 16, status_penanganan: 20, tahun_bantuan_terakhir: 21 };
  for (let rn = legacy ? 3 : 2; rn <= sheet.rowCount; rn++) {
    const row = sheet.getRow(rn);
    const get = (key: string) => {
      const col = legacy ? old[key] : headers.get(key);
      return col ? value(row.getCell(col)) : null;
    };
    // Abaikan baris kosong yang hanya mempunyai formula Q/N/R bawaan template.
    const inputCols = legacy ? [2,3,4,5,6,7,8,10,11,12,13,16,20,21] : [...headers.values()];
    if (inputCols.every(col => row.getCell(col).value === null || row.getCell(col).value === "")) continue;
    try {
      const num = (key: string) => { const v = get(key); return v === null ? null : typeof v === "number" ? v : Number.NaN; };
      const status = get("status_penanganan");
      const statusKey = String(status ?? "").trim().toLowerCase();
      if (!["", "sudah ditangani", "belum ditangani"].includes(statusKey)) throw new Error("Status penanganan tidak dikenal.");
      const parsed = uploadRowSchema.safeParse({
        kodeRumah: get("kode_rumah") ?? randomUUID(), desil: num("desil"), pekerjaan: get("pekerjaan"), penghasilan: num("penghasilan"),
        luasBangunan: num("luas_bangunan"), jumlahPenghuni: num("jumlah_penghuni"), kepemilikan: get("kepemilikan"), legalitasLahan: get("legalitas_lahan"),
        sumberAirMinum: get("sumber_air_minum"), sanitasi: get("sanitasi"),
        sudahDitangani: statusKey === "" ? null : statusKey === "sudah ditangani",
        tahunBantuanTerakhir: num("tahun_bantuan_terakhir"),
        komponenFisik: { atap: get("atap"), dinding: get("dinding"), lantai: get("lantai"), kolom_balok: get("kolom_balok"), kecukupan_ruang: get("kecukupan_ruang") },
      });
      if (!parsed.success) {
        invalid++;
        if (errors.length < 100) errors.push({ row: rn, field: parsed.error.issues[0].path.join("."), message: "Nilai kosong, tipe, atau pilihan tidak valid." });
      } else if (codes.has(parsed.data.kodeRumah)) {
        invalid++; if (errors.length < 100) errors.push({ row: rn, field: "kode_rumah", message: "Kode rumah duplikat." });
      } else { codes.add(parsed.data.kodeRumah); rows.push(parsed.data); }
    } catch {
      invalid++; if (errors.length < 100) errors.push({ row: rn, field: "input", message: "Input tidak valid; isi kolom sesuai template tanpa formula." });
    }
  }
  if (rows.length + invalid === 0) throw new BadRequestError("Excel tidak memiliki baris data.");
  return { rows, invalid, errors, total: rows.length + invalid,
    warnings: ["Skor Q dan kategori lama diabaikan; dihitung ulang dengan bobot 60/35/5.",
      ...(legacy ? ["Template CPCL: wilayah diambil dari form; kode anonim dibuat otomatis. Kolom tahun bantuan dibaca dari U, bukan tahun dataset.", "Air minum dan sanitasi belum ada dalam template ini; nilainya null."] : [])] };
}
