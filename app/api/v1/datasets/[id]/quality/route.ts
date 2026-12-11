import { withApiHandler } from "@/lib/core/api-handler";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import { successResponse } from "@/lib/core/response";
import { readDatasetResearch, summarizeDataset } from "@/lib/modules/datasets/dataset-research";

export const GET = withApiHandler(async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireRole(request, "PETUGAS");
  return successResponse(summarizeDataset(await readDatasetResearch(parseId((await ctx.params).id))));
});
