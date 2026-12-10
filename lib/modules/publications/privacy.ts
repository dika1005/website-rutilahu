import { statisticsSchema } from "@/lib/modules/program-statistics/statistics.schema";
export function publicSnapshot(input: unknown) {
  const data = statisticsSchema.parse(input);
  const fields = ["total_rtlh", "kuota", "realisasi"] as const;
  const summary = { total_rtlh: data.total_rtlh, kuota: data.kuota, realisasi: data.realisasi } as Record<typeof fields[number], number | "<5">;
  const rows = data.per_kecamatan.map(k => ({ ...k })) as { kecamatan: string; total_rtlh: number | "<5"; kuota: number | "<5"; realisasi: number | "<5" }[];
  for (const field of fields) {
    if (data[field] > 0 && data[field] < 5) summary[field] = "<5";
  }
  // Hilangkan seluruh rincian saat ada sel kecil agar total tidak membocorkannya lewat pengurangan.
  if (data.per_kecamatan.some(k => fields.some(field => k[field] > 0 && k[field] < 5)))
    return { summary, perKecamatan: [], cakupan: "Kabupaten Kuningan" as const };
  return { summary, perKecamatan: rows, cakupan: "Kabupaten Kuningan" as const };
}
