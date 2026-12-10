import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { readHouse } from "@/lib/modules/houses/house.service";

export const GET = withApiHandler(async (request: Request, ctx: IdContext) => {
  await requireRole(request, "PETUGAS");
  return successResponse(await readHouse(parseId((await ctx.params).id)));
});
