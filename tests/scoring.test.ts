import { expect, test } from "bun:test";
import { calculateScore, category, assistanceEligibility } from "../lib/modules/datasets/scoring";
import { publicSnapshot } from "../lib/modules/publications/privacy";
import { statisticsSchema } from "../lib/modules/program-statistics/statistics.schema";
test("bobot ruang 5%, poin bahan, dan perhitungan ulang contoh dinas", () => {
  const input = { atap: "Genteng", dinding: "GRC", lantai: "Tanah", kolom_balok: "Tidak Ada", kecukupan_ruang: "Rusak Sedang" };
  expect(calculateScore(input)).toMatchObject({ skorDinas: 3.2, kategoriDinas: "BERAT", poinNonStruktur: 5, skorNonStruktur: 2 });
  expect(calculateScore({ ...input, dinding: "Tembok", lantai: "Plesteran", kecukupan_ruang: "Baik" })).toMatchObject({ skorDinas: 2.75, kategoriDinas: "SEDANG" });
  expect(calculateScore({ ...input, kolom_balok: "Baik", kecukupan_ruang: "Baik" }).skorDinas).toBe(0.7);
  expect(() => calculateScore({ ...input, atap: "Tidak dikenal" })).toThrow();
  expect(() => calculateScore({ ...input, desil: 1 })).toThrow();
});
test("kategori dinas tepat pada batas", () => {
  expect([0, 0.99, 1, 1.99, 2, 2.99, 3, 4].map(category)).toEqual(["BAIK", "BAIK", "RINGAN", "RINGAN", "SEDANG", "SEDANG", "BERAT", "BERAT"]);
  for (const v of [-1, NaN, 4.1]) expect(() => category(v)).toThrow();
});
test("batas 10 tahun bantuan dan status yang belum diketahui", () => {
  expect(assistanceEligibility(2023, 2026, true)).toBe(false);
  expect(assistanceEligibility(2016, 2026, true)).toBe(true);
  expect(assistanceEligibility(null, 2026, null)).toBeNull();
  expect(assistanceEligibility(null, 2026, true)).toBeNull();
  expect(assistanceEligibility(null, 2026, false)).toBe(true);
});
test("snapshot menyamarkan seluruh total kecil dan menghilangkan rincian yang dapat ditebak", () => {
  const input = { total_rtlh: 3, kuota: 2, realisasi: 1, sumber: "Data agregat uji", is_dummy: true,
    per_kecamatan: [{ kecamatan: "Contoh", total_rtlh: 3, kuota: 2, realisasi: 1 }] };
  const output = publicSnapshot(input);
  expect(output.summary).toEqual({ total_rtlh: "<5", kuota: "<5", realisasi: "<5" });
  expect(output.perKecamatan).toEqual([]);
  expect(output).not.toHaveProperty("sumber");
  expect(() => statisticsSchema.parse({ ...input, total_rtlh: 4 })).toThrow();
});
