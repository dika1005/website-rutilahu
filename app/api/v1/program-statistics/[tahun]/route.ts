import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseJsonBody } from "@/lib/core/validation";
import type { YearContext } from "@/lib/core/route-types";
import { readStatistics } from "@/lib/modules/program-statistics/statistics.service";
import { saveStatistics } from "@/lib/modules/program-statistics/statistics.repository";
import { statisticsSchema, yearSchema } from "@/lib/modules/program-statistics/statistics.schema";

export const GET = withApiHandler(async (request: Request, ctx: YearContext) => {
  await requireRole(request, "ADMIN");
  return successResponse(await readStatistics(yearSchema.parse((await ctx.params).tahun)));
});
export const PUT = withApiHandler(async (request: Request, ctx: YearContext) => {
  const user = await requireRole(request, "ADMIN");
  return successResponse(await saveStatistics(yearSchema.parse((await ctx.params).tahun), await parseJsonBody(request, statisticsSchema), user.id));
});
