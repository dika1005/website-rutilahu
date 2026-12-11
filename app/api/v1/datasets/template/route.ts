import { withApiHandler } from "@/lib/core/api-handler";
import { requireRole } from "@/lib/core/auth";
import { createDatasetTemplate, workbookResponse } from "@/lib/modules/datasets/dataset-workbook";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "PETUGAS");
  return workbookResponse(await createDatasetTemplate(), "template-rutilahu.xlsx");
});
