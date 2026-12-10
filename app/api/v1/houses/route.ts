import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import { parsePagination, paginationMeta } from "@/lib/core/pagination";
import { z } from "zod";
import { getDataset } from "@/lib/modules/datasets/dataset.repository";
import { findHouses } from "@/lib/modules/houses/house.repository";
import { mapHouse } from "@/lib/modules/houses/house.mapper";
import { ConflictError, NotFoundError } from "@/lib/core/errors";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "PETUGAS");
  const params = new URL(request.url).searchParams;
  const datasetId = parseId(params.get("dataset_id") ?? "");
  const dataset = await getDataset(datasetId);
  if (!dataset) throw new NotFoundError();
  if (dataset.status !== "SELESAI") throw new ConflictError("Dataset belum selesai diproses.");
  const category = z.enum(["baik", "ringan", "sedang", "berat"]).optional().parse(params.get("kategori") ?? undefined);
  const desa = z.string().trim().min(1).max(100).optional().parse(params.get("desa") ?? undefined);
  const p = parsePagination(params);
  const kategoriDinas = category?.toUpperCase() as "BAIK" | "RINGAN" | "SEDANG" | "BERAT" | undefined;
  const [houses, total] = await findHouses({ datasetId, kategoriDinas, desa }, p.skip, p.take);
  return successResponse(houses.map(h => mapHouse(h, dataset.tahun)), { meta: paginationMeta(total, p) });
});
