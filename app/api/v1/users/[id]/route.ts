import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse, noContentResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId, parseJsonBody } from "@/lib/core/validation";
import type { IdContext } from "@/lib/core/route-types";
import { updateUser } from "@/lib/modules/users/user.service";
import { updateUserSchema } from "@/lib/modules/users/user.schema";

export const PUT = withApiHandler(async (request: Request, ctx: IdContext) => {
  await requireRole(request, "ADMIN");
  return successResponse(await updateUser(parseId((await ctx.params).id), await parseJsonBody(request, updateUserSchema)));
});
export const DELETE = withApiHandler(async (request: Request, ctx: IdContext) => {
  await requireRole(request, "ADMIN");
  await updateUser(parseId((await ctx.params).id), { aktif: false });
  return noContentResponse();
});
