import { z } from "zod";

export const damageSchema = z.enum(["Baik", "Rusak Ringan", "Rusak Sedang", "Rusak Berat", "Tidak Ada"]);
export const componentsSchema = z.object({
  atap: z.enum(["Asbes", "Multiroof", "Genteng"]),
  dinding: z.enum(["Bilik", "GRC", "Tembok"]),
  lantai: z.enum(["Tanah", "Plesteran", "Tegel", "Keramik"]),
  kolom_balok: damageSchema,
  kecukupan_ruang: damageSchema,
}).strict();
export const scoringConfig = {
  versi: "dinas-60-35-5-v1", bobot: { struktur: 0.6, non_struktur: 0.35, ruang: 0.05 },
  poin: { atap: { Asbes: 1, Multiroof: 3, Genteng: 3 }, dinding: { Bilik: 1, GRC: 1, Tembok: 3 },
    lantai: { Tanah: 1, Plesteran: 2, Tegel: 3, Keramik: 3 } },
  batas: { baik: 1, ringan: 2, sedang: 3, maksimum: 4 },
  sumber: "Konfirmasi dinas: koefisien ruang 0,05; tabel referensi Excel Ciawilor",
};
const levels = { Baik: 0, "Rusak Ringan": 1, "Rusak Sedang": 2, "Rusak Berat": 3, "Tidak Ada": 4 };
export function category(score: number) {
  if (!Number.isFinite(score) || score < 0 || score > 4) throw new RangeError("Skor di luar rentang 0–4.");
  return score < 1 ? "BAIK" as const : score < 2 ? "RINGAN" as const : score < 3 ? "SEDANG" as const : "BERAT" as const;
}
export function calculateScore(input: unknown) {
  const c = componentsSchema.parse(input);
  const total = scoringConfig.poin.atap[c.atap] + scoringConfig.poin.dinding[c.dinding] + scoringConfig.poin.lantai[c.lantai];
  const non = total <= 3 ? 3 : total <= 6 ? 2 : 1;
  const struktur = levels[c.kolom_balok];
  const ruang = levels[c.kecukupan_ruang];
  // Hitung dalam satuan perseratus agar nilai batas tidak bergeser karena floating point.
  const score = (60 * struktur + 35 * non + 5 * ruang) / 100;
  return { skorStruktur: struktur, skorNonStruktur: non, skorRuang: ruang, skorDinas: score,
    kategoriDinas: category(score), poinNonStruktur: total };
}
export function assistanceEligibility(tahun: number | null, referenceYear: number, sudahDitangani: boolean | null) {
  if (tahun === null) return sudahDitangani === false ? true : null;
  return tahun > referenceYear ? null : referenceYear - tahun >= 10;
}
