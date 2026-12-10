import { withApiHandler } from "@/lib/core/api-handler";
import { noContentResponse } from "@/lib/core/response";
import { requireUser, getBearerToken } from "@/lib/core/auth";
import { logout } from "@/lib/modules/auth/auth.service";

export const POST = withApiHandler(async (request: Request) => {
  await requireUser(request);
  await logout(getBearerToken(request));
  return noContentResponse();
});
