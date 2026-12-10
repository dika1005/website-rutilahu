import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { approvePublication } from "@/lib/modules/publications/publication.service";

export const PUT = withApiHandler(async (request: Request, ctx: IdContext) => {
  const user = await requireRole(request, "ADMIN");
  return successResponse(await approvePublication(parseId((await ctx.params).id), user.id));
});
