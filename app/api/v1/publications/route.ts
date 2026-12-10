import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { listPublicationOverview } from "@/lib/modules/publications/publication.repository";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  return successResponse(await listPublicationOverview());
});
