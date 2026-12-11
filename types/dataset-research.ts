export type WorkerHealth = { status: "ACTIVE" | "UNAVAILABLE"; checkedAt: string; lastSeenAt: string | null };
export type DatasetQuality = {
  total: number;
  locations: { kecamatan: string; desa: string; count: number }[];
  fields: { field: string; label: string; filled: number; missing: number }[];
  categories: { category: "baik" | "ringan" | "sedang" | "berat"; count: number }[] | null;
  warnings: string[];
};
