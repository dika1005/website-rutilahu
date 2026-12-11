import { withApiHandler } from "@/lib/core/api-handler";
import { requireRole } from "@/lib/core/auth";
import { successResponse } from "@/lib/core/response";
import { readWorkerHealth } from "@/lib/modules/datasets/worker-health";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "PETUGAS", "ADMIN");
  return successResponse(await readWorkerHealth());
});
