export const datasetFields = [
  { key: "kodeRumah", column: "kode_rumah", label: "Kode rumah", type: "UUID", required: false, rule: "UUID anonim. Kosong: dibuat otomatis; gunakan kembali kode yang sama untuk rumah yang sama.", unit: "", role: "Pelacakan, bukan fitur model" },
  { key: "atap", column: "atap", label: "Atap", type: "Kategori", required: true, rule: "Asbes; Multiroof; Genteng", unit: "", role: "Komponen rumus dinas" },
  { key: "dinding", column: "dinding", label: "Dinding", type: "Kategori", required: true, rule: "Bilik; GRC; Tembok", unit: "", role: "Komponen rumus dinas" },
  { key: "lantai", column: "lantai", label: "Lantai", type: "Kategori", required: true, rule: "Tanah; Plesteran; Tegel; Keramik", unit: "", role: "Komponen rumus dinas" },
  { key: "kolom_balok", column: "kolom_balok", label: "Kolom / balok", type: "Kategori", required: true, rule: "Baik; Rusak Ringan; Rusak Sedang; Rusak Berat; Tidak Ada", unit: "", role: "Komponen rumus dinas" },
  { key: "kecukupan_ruang", column: "kecukupan_ruang", label: "Kecukupan ruang", type: "Kategori", required: true, rule: "Baik; Rusak Ringan; Rusak Sedang; Rusak Berat; Tidak Ada", unit: "", role: "Komponen rumus dinas" },
  { key: "desil", column: "desil", label: "Desil", type: "Bilangan bulat", required: false, rule: "1–10", unit: "", role: "Fitur penelitian calon; belum memengaruhi skor dinas" },
  { key: "pekerjaan", column: "pekerjaan", label: "Pekerjaan", type: "Kategori teks", required: false, rule: "Kategori dari dinas, maksimal 100 karakter; tanpa identitas pribadi", unit: "", role: "Fitur penelitian calon" },
  { key: "penghasilan", column: "penghasilan", label: "Penghasilan", type: "Angka", required: false, rule: "0–9999999999,99; periode penghasilan mengikuti definisi pengumpulan data dinas", unit: "Rupiah", role: "Fitur penelitian calon" },
  { key: "luasBangunan", column: "luas_bangunan", label: "Luas bangunan", type: "Angka", required: false, rule: "Lebih dari 0, maksimal 999999,99", unit: "m²", role: "Fitur penelitian calon" },
  { key: "jumlahPenghuni", column: "jumlah_penghuni", label: "Jumlah penghuni", type: "Bilangan bulat", required: false, rule: "1–1000", unit: "Orang", role: "Fitur penelitian calon" },
  { key: "kepemilikan", column: "kepemilikan", label: "Kepemilikan", type: "Kategori teks", required: false, rule: "Kategori dari dinas, maksimal 50 karakter; tanpa nama pemilik", unit: "", role: "Fitur penelitian calon" },
  { key: "legalitasLahan", column: "legalitas_lahan", label: "Legalitas lahan", type: "Kategori teks", required: false, rule: "Kategori dari dinas, maksimal 50 karakter; tanpa nomor dokumen", unit: "", role: "Fitur penelitian calon" },
  { key: "sumberAirMinum", column: "sumber_air_minum", label: "Sumber air minum", type: "Kategori teks", required: false, rule: "Kategori dari dinas, maksimal 100 karakter", unit: "", role: "Fitur penelitian calon" },
  { key: "sanitasi", column: "sanitasi", label: "Sanitasi", type: "Kategori teks", required: false, rule: "Kategori dari dinas, maksimal 100 karakter", unit: "", role: "Fitur penelitian calon" },
  { key: "sudahDitangani", column: "status_penanganan", label: "Status penanganan", type: "Kategori", required: false, rule: "sudah ditangani; belum ditangani; kosong berarti belum diketahui", unit: "", role: "Indikator verifikasi, bukan penetapan penerima" },
  { key: "tahunBantuanTerakhir", column: "tahun_bantuan_terakhir", label: "Tahun bantuan terakhir", type: "Bilangan bulat", required: false, rule: "1900–2100; jangan diisi jika status belum ditangani", unit: "Tahun", role: "Riwayat bantuan, berbeda dari tahun penilaian" },
] as const;

export const optionalResearchFields = datasetFields.filter(field => !field.required && field.key !== "kodeRumah");
