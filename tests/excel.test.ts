import { expect, mock, test } from "bun:test";
import ExcelJS from "exceljs";
mock.module("server-only", () => ({}));
const { parseExcel } = await import("../lib/modules/datasets/excel");
async function fixture(formula = false) {
  const wb = new ExcelJS.Workbook(); const s = wb.addWorksheet("input");
  s.addRow(["nama", "nik", "alamat", "atap", "dinding", "lantai", "kolom_balok", "kecukupan_ruang", "sumber_air_minum", "sanitasi"]);
  s.addRow(["DATA_PRIBADI_UJI", "1234567890123456", "ALAMAT_UJI", formula ? { formula: "1+1", result: 2 } : "Genteng", "GRC", "Tanah", "Tidak Ada", "Rusak Sedang", "Sumur", "Jamban"]);
  return Buffer.from(await wb.xlsx.writeBuffer());
}
test("unggah mengambil whitelist anonim dan fitur survei", async () => {
  const data = await parseExcel(await fixture());
  expect(data.total).toBe(1); expect(data.invalid).toBe(0);
  expect(data.rows[0].sanitasi).toBe("Jamban");
  expect(data.rows[0].sudahDitangani).toBeNull();
  for (const secret of ["DATA_PRIBADI_UJI", "1234567890123456", "ALAMAT_UJI"]) expect(JSON.stringify(data)).not.toContain(secret);
});
test("formula pada input ditolak, laporan tidak menyalin nilai mentah", async () => {
  const data = await parseExcel(await fixture(true));
  expect(data.invalid).toBe(1); expect(data.rows).toHaveLength(0);
  expect(JSON.stringify(data.errors)).not.toContain("DATA_PRIBADI_UJI");
});
test("file selain arsip XLSX ditolak", async () => {
  await expect(parseExcel(Buffer.from("bukan excel"))).rejects.toThrow();
});
