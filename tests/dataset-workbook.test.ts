import { expect, mock, test } from "bun:test";
import ExcelJS from "exceljs";

mock.module("server-only", () => ({}));
const { createDatasetTemplate, createDatasetExport } = await import("../lib/modules/datasets/dataset-workbook");
const { parseExcel } = await import("../lib/modules/datasets/excel");
const { summarizeDataset } = await import("../lib/modules/datasets/dataset-research");
const { Prisma } = await import("../generated/prisma/client");
import type { DatasetResearch } from "../lib/modules/datasets/dataset-research";

function fixture(): DatasetResearch {
  return {
    dataset: { id: 1, nama: "Contoh sintetis", tahun: 2026, status: "SELESAI", isDummy: true, createdAt: new Date("2026-12-11T00:00:00Z"), jumlahBarisValid: 2, konfigurasiPenilaian: { versi: "uji" } },
    houses: [0, 1].map(index => ({
      id: index + 1, kodeRumah: crypto.randomUUID(), kecamatan: "Contoh", desa: "Contoh",
      komponenFisik: { atap: "Genteng", dinding: "GRC", lantai: "Tanah", kolom_balok: "Tidak Ada", kecukupan_ruang: "Rusak Sedang" },
      desil: null, pekerjaan: "=1+1", penghasilan: index === 0 ? new Prisma.Decimal(0) : null,
      luasBangunan: null, jumlahPenghuni: null, kepemilikan: null, legalitasLahan: null,
      sumberAirMinum: null, sanitasi: null, sudahDitangani: index === 0 ? false : null,
      tahunBantuanTerakhir: index === 0 ? null : 2027,
      skorStruktur: new Prisma.Decimal(4), skorNonStruktur: new Prisma.Decimal(2), skorRuang: new Prisma.Decimal(2), skorDinas: new Prisma.Decimal(3.2),
      kategoriDinas: "BERAT", koreksi: index === 0 ? { kategoriKoreksi: "SEDANG" } : null,
    })),
  };
}

test("template tidak berisi rumah contoh dan dapat diisi lalu dibaca parser yang ada", async () => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await createDatasetTemplate());
  const sheet = workbook.getWorksheet("rumah")!;
  expect(sheet.rowCount).toBe(1);
  expect(workbook.getWorksheet("kamus_data")).toBeDefined();
  expect(workbook.getWorksheet("petunjuk")).toBeDefined();
  await expect(parseExcel(Buffer.from(await workbook.xlsx.writeBuffer()))).rejects.toThrow("tidak memiliki baris data");
  sheet.addRow([null, "Genteng", "GRC", "Tanah", "Tidak Ada", "Rusak Sedang"]);
  const parsed = await parseExcel(Buffer.from(await workbook.xlsx.writeBuffer()));
  expect(parsed.total).toBe(1);
  expect(parsed.invalid).toBe(0);
  expect(parsed.rows[0].komponenFisik.kolom_balok).toBe("Tidak Ada");
});

test("ringkasan menghitung nol dan false sebagai terisi serta mempertahankan data tidak diketahui", () => {
  const result = summarizeDataset(fixture());
  expect(result.total).toBe(2);
  expect(result.fields.find(field => field.field === "penghasilan")).toMatchObject({ filled: 1, missing: 1 });
  expect(result.fields.find(field => field.field === "status_penanganan")).toMatchObject({ filled: 1, missing: 1 });
  expect(result.categories?.find(row => row.category === "berat")?.count).toBe(2);
  expect(result.warnings.some(warning => warning.includes("setelah tahun penilaian"))).toBe(true);
  const pending = fixture(); pending.dataset.status = "DIUNGGAH";
  expect(summarizeDataset(pending).categories).toBeNull();
});

test("ekspor mempertahankan angka, null, kategori koreksi terpisah, dan teks formula sebagai teks", async () => {
  const workbook = new ExcelJS.Workbook();
  const data = fixture();
  Object.assign(data.houses[0], { catatan: "PRIVATE_NOTE", petugasId: 999, nik: "PRIVATE_NIK" });
  await workbook.xlsx.load(await createDatasetExport(data));
  const sheet = workbook.getWorksheet("rumah")!;
  const headers = sheet.getRow(1).values as string[];
  const cell = (row: number, key: string) => sheet.getRow(row).getCell(headers.indexOf(key));
  expect(sheet.rowCount).toBe(3);
  expect(cell(2, "penghasilan").value).toBe(0);
  expect(cell(3, "penghasilan").value).toBeNull();
  expect(cell(2, "status_penanganan").value).toBe("belum ditangani");
  expect(cell(2, "skor_dinas").value).toBe(3.2);
  expect(cell(2, "kategori_dinas").value).toBe("berat");
  expect(cell(2, "kategori_koreksi").value).toBe("sedang");
  expect(cell(2, "pekerjaan").type).toBe(ExcelJS.ValueType.String);
  expect(cell(2, "pekerjaan").value).toBe("=1+1");
  const contents = JSON.stringify(workbook.model);
  expect(contents).not.toContain("PRIVATE_NOTE");
  expect(contents).not.toContain("PRIVATE_NIK");
  expect(headers).not.toContain("petugas_id");
  expect(workbook.getWorksheet("metadata")).toBeDefined();
  expect(workbook.getWorksheet("kamus_data")).toBeDefined();
});

test("ekspor menolak dataset belum selesai dan jumlah baris yang tidak konsisten", async () => {
  const data = fixture();
  data.dataset.status = "MENUNGGU";
  await expect(createDatasetExport(data)).rejects.toThrow("setelah penilaian dinas selesai");
  data.dataset.status = "SELESAI";
  data.dataset.jumlahBarisValid = 3;
  await expect(createDatasetExport(data)).rejects.toThrow("Jumlah rumah");
});
