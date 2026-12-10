import "server-only";
import { NotFoundError } from "@/lib/core/errors";
import { getStatistics } from "./statistics.repository";
export async function readStatistics(tahun: number) {
  const data = await getStatistics(tahun);
  if (!data) throw new NotFoundError("Statistik program tahun ini belum diisi.");
  return data;
}
