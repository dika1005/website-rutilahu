import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { programInfo } from "@/lib/modules/public/public.service";

export const GET = withApiHandler(async () => successResponse(programInfo));
