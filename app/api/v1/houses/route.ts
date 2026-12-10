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
  const sort = z.enum(["skor_dinas", "desa"]).default("skor_dinas").parse(params.get("sort") ?? undefined);
  const direction = z.enum(["asc", "desc"]).default("desc").parse(params.get("direction") ?? undefined);
  const p = parsePagination(params);
  const kategoriDinas = category?.toUpperCase() as "BAIK" | "RINGAN" | "SEDANG" | "BERAT" | undefined;
  const orderBy: import("@/generated/prisma/client").Prisma.RumahOrderByWithRelationInput[] = sort === "desa"
    ? [{ desa: direction }, { id: "asc" }]
    : [{ skorDinas: direction }, { id: "asc" }];
  const [houses, total] = await findHouses({ datasetId, kategoriDinas, desa: desa ? { contains: desa } : undefined }, p.skip, p.take, orderBy);
  return successResponse(houses.map(h => mapHouse(h, dataset.tahun)), { meta: paginationMeta(total, p) });
});
