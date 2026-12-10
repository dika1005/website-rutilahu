import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parsePagination, paginationMeta } from "@/lib/core/pagination";
import { uploadDataset } from "@/lib/modules/datasets/dataset.service";
import { listDatasets } from "@/lib/modules/datasets/dataset.repository";
import { z } from "zod";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "PETUGAS", "ADMIN");
  const params = new URL(request.url).searchParams;
  const p = parsePagination(params);
  const status = z.enum(["DIUNGGAH", "MENUNGGU", "DIPROSES", "SELESAI", "GAGAL"]).optional().parse(params.get("status") ?? undefined);
  const [datasets, total] = await listDatasets(p.skip, p.take, status);
  return successResponse(datasets, { meta: paginationMeta(total, p) });
});
export const POST = withApiHandler(async (request: Request) => {
  const user = await requireRole(request, "PETUGAS");
  return successResponse(await uploadDataset(request, user.id), { status: 201 });
});
