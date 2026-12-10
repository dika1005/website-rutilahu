import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { readPublic } from "@/lib/modules/public/public.service";
import { yearSchema } from "@/lib/modules/program-statistics/statistics.schema";

export const GET = withApiHandler(async (request: Request) => {
  const year = new URL(request.url).searchParams.get("tahun");
  const data = await readPublic(year === null ? undefined : yearSchema.parse(year));
  return successResponse({ publication_id: data.publication_id, tahun: data.tahun, is_dummy: data.is_dummy, per_kecamatan: data.perKecamatan });
});
