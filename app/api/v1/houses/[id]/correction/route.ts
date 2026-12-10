import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId, parseJsonBody } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { saveCorrection } from "@/lib/modules/houses/house.service";
import { correctionSchema } from "@/lib/modules/houses/house.schema";

export const PUT = withApiHandler(async (request: Request, ctx: IdContext) => {
  const user = await requireRole(request, "PETUGAS");
  return successResponse(await saveCorrection(parseId((await ctx.params).id), await parseJsonBody(request, correctionSchema), user.id));
});
