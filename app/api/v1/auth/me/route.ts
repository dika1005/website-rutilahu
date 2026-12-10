import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireUser } from "@/lib/core/auth";
export const GET = withApiHandler(async (request: Request) => successResponse(await requireUser(request)));
