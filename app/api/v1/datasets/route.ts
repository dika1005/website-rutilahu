import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parsePagination, paginationMeta } from "@/lib/core/pagination";
import { uploadDataset } from "@/lib/modules/datasets/dataset.service";
import { listDatasets } from "@/lib/modules/datasets/dataset.repository";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "PETUGAS", "ADMIN");
  const p = parsePagination(new URL(request.url).searchParams);
  const [datasets, total] = await listDatasets(p.skip, p.take);
  return successResponse(datasets, { meta: paginationMeta(total, p) });
});
export const POST = withApiHandler(async (request: Request) => {
  const user = await requireRole(request, "PETUGAS");
  return successResponse(await uploadDataset(request, user.id), { status: 201 });
});
