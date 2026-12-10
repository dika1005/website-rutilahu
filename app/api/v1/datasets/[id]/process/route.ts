import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { enqueueDataset } from "@/lib/modules/datasets/dataset.service";

export const POST = withApiHandler(async (request: Request, ctx: IdContext) => {
  await requireRole(request, "PETUGAS");
  return successResponse(await enqueueDataset(parseId((await ctx.params).id)), { status: 202 });
});
