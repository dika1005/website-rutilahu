import "server-only";
import ExcelJS from "exceljs";
import { ConflictError } from "@/lib/core/errors";
import { datasetFields } from "./data-dictionary";
import type { DatasetResearch } from "./dataset-research";

const workbookVersion = "penelitian-v1";

function dictionary(workbook: ExcelJS.Workbook) {
  const sheet = workbook.addWorksheet("kamus_data");
  sheet.addRow(["Kolom", "Tipe", "Wajib untuk skor dinas", "Aturan / pilihan", "Satuan", "Peran"]);
  for (const field of datasetFields) sheet.addRow([field.column, field.type, field.required ? "Ya" : "Tidak", field.rule, field.unit, field.role]);
  sheet.addRow(["Nilai kosong", "", "", "Kosong berarti belum diketahui. Nol dan belum ditangani adalah nilai tersendiri; jangan mengisi nol untuk menggantikan data yang tidak diketahui."]);
  sheet.addRow(["Privasi", "", "", "Jangan masukkan nama, NIK, alamat, nomor dokumen, atau identitas lain pada kolom teks."]);
  sheet.addRow(["Angka", "", "", "Isi dengan angka Excel, bukan formula atau teks rentang. Fitur penelitian belum memengaruhi skor dinas."]);
  sheet.getColumn(4).width = 90;
  return sheet;
}

function finish(workbook: ExcelJS.Workbook) {
  for (const sheet of workbook.worksheets) {
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.getRow(1).font = { bold: true };
    sheet.columns.forEach(column => { column.width ??= 25; });
    sheet.eachRow(row => { row.alignment = { vertical: "top", wrapText: true }; });
  }
  return workbook.xlsx.writeBuffer();
}

export async function createDatasetTemplate() {
  const workbook = new ExcelJS.Workbook();
  const data = workbook.addWorksheet("rumah");
  data.addRow(datasetFields.map(field => field.column));
  const instructions = workbook.addWorksheet("petunjuk");
  instructions.addRow(["Topik", "Petunjuk"]);
  instructions.addRow(["Pengisian", "Isi mulai baris 2 pada lembar rumah. Satu file untuk satu desa. Tidak ada baris contoh di lembar data."]);
  instructions.addRow(["Kolom wajib", "atap, dinding, lantai, kolom_balok, kecukupan_ruang. Kolom lain opsional."]);
  instructions.addRow(["Wilayah dan tahun", "Isi kecamatan, desa, serta tahun penilaian di formulir web. Tahun bantuan terakhir dibaca dari kolom tersendiri."]);
  instructions.addRow(["Batas", "Format .xlsx, maksimal 5 MB, 5.000 baris data. Semua baris harus valid sebelum diproses."]);
  instructions.addRow(["Kode anonim", "Gunakan UUID yang sama untuk rumah yang sama jika tersedia dari dinas. Kode baru yang dibuat otomatis tidak mendeteksi duplikat antarunggahan."]);
  instructions.addRow(["Versi template", workbookVersion]);
  dictionary(workbook);
  instructions.getColumn(2).width = 90;
  return finish(workbook);
}

export async function createDatasetExport({ dataset, houses }: DatasetResearch) {
  if (dataset.status !== "SELESAI") throw new ConflictError("Ekspor penelitian tersedia setelah penilaian dinas selesai.");
  if (houses.length !== dataset.jumlahBarisValid) throw new ConflictError("Jumlah rumah tidak sesuai dengan metadata dataset.");
  const workbook = new ExcelJS.Workbook();
  const data = workbook.addWorksheet("rumah");
  data.addRow(["dataset_id", "rumah_id", "kecamatan", "desa", "tahun_penilaian", "is_dummy", ...datasetFields.map(field => field.column), "skor_struktur", "skor_non_struktur", "skor_ruang", "skor_dinas", "kategori_dinas", "kategori_koreksi"]);
  for (const house of houses) {
    const physical = house.komponenFisik && typeof house.komponenFisik === "object" && !Array.isArray(house.komponenFisik) ? house.komponenFisik : {};
    const fields = datasetFields.map(field => {
      if (field.required) return (physical[field.key] as string | null) ?? null;
      if (field.key === "sudahDitangani") return house.sudahDitangani === null ? null : house.sudahDitangani ? "sudah ditangani" : "belum ditangani";
      const value = house[field.key];
      return value !== null && typeof value === "object" ? value.toNumber() : value;
    });
    data.addRow([dataset.id, house.id, house.kecamatan, house.desa, dataset.tahun, dataset.isDummy,
      ...fields, house.skorStruktur?.toNumber() ?? null, house.skorNonStruktur?.toNumber() ?? null,
      house.skorRuang?.toNumber() ?? null, house.skorDinas?.toNumber() ?? null,
      house.kategoriDinas?.toLowerCase() ?? null, house.koreksi?.kategoriKoreksi?.toLowerCase() ?? null]);
  }
  const definitions = dictionary(workbook);
  for (const [column, meaning] of [
    ["dataset_id", "ID sumber unggahan; pelacakan, bukan fitur prediksi"], ["rumah_id", "ID baris internal; pelacakan, bukan fitur prediksi"],
    ["kecamatan", "Wilayah dari formulir unggah"], ["desa", "Wilayah dari formulir unggah"], ["tahun_penilaian", "Tahun acuan dataset; berbeda dari tahun bantuan"],
    ["is_dummy", "true: data contoh; false: tidak ditandai contoh. Bukan fitur prediksi"],
    ["skor_struktur", "Tingkat kerusakan struktur yang dipakai rumus dinas"], ["skor_non_struktur", "Tingkat nonstruktur hasil konversi bahan"],
    ["skor_ruang", "Tingkat kecukupan ruang yang dipakai rumus dinas"], ["skor_dinas", "Hasil rumus dinas 60/35/5, rentang 0–4; calon target, bukan fitur untuk memprediksi dirinya"],
    ["kategori_dinas", "Kategori hasil rumus dinas: baik, ringan, sedang, berat; calon label"],
    ["kategori_koreksi", "Kategori koreksi petugas; terpisah dari label dinas, belum otomatis menjadi label pelatihan tervalidasi"],
  ]) definitions.addRow([column, "", "", meaning]);
  const metadata = workbook.addWorksheet("metadata");
  metadata.addRow(["Properti", "Nilai"]);
  for (const row of [
    ["versi_ekspor", workbookVersion], ["dataset_id", dataset.id], ["nama_dataset", dataset.nama],
    ["tahun_penilaian", dataset.tahun], ["is_dummy", dataset.isDummy], ["jumlah_rumah", houses.length],
    ["diunggah_pada", dataset.createdAt.toISOString()], ["diekspor_pada", new Date().toISOString()],
    ["konfigurasi_penilaian", JSON.stringify(dataset.konfigurasiPenilaian)],
    ["cakupan", "Seluruh rumah pada dataset ini; bukan seluruh kabupaten"],
    ["penggunaan", "Data internal penelitian. Catatan bebas dan identitas petugas tidak disertakan. Ekspor ini bukan template unggah ulang."],
  ]) metadata.addRow(row);
  metadata.getColumn(2).width = 90;
  return finish(workbook);
}

export function workbookResponse(buffer: Awaited<ReturnType<typeof createDatasetTemplate>>, filename: string) {
  return new Response(new Uint8Array(buffer), { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
  } });
}
