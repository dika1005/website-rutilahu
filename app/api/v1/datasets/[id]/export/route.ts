import { withApiHandler } from "@/lib/core/api-handler";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import { readDatasetResearch } from "@/lib/modules/datasets/dataset-research";
import { createDatasetExport, workbookResponse } from "@/lib/modules/datasets/dataset-workbook";

export const GET = withApiHandler(async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireRole(request, "PETUGAS");
  const id = parseId((await ctx.params).id);
  return workbookResponse(await createDatasetExport(await readDatasetResearch(id)), `dataset-${id}-penelitian.xlsx`);
});
