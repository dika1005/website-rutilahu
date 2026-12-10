import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { getDataset } from "@/lib/modules/datasets/dataset.repository";
import { NotFoundError } from "@/lib/core/errors";

export const GET = withApiHandler(async (request: Request, ctx: IdContext) => {
  await requireRole(request, "PETUGAS");
  const dataset = await getDataset(parseId((await ctx.params).id));
  if (!dataset) throw new NotFoundError();
  return successResponse(dataset);
});
