import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { parseJsonBody } from "@/lib/core/validation";
import { login } from "@/lib/modules/auth/auth.service";
import { loginSchema } from "@/lib/modules/auth/auth.schema";
import { consumeLoginAttempt } from "@/lib/modules/auth/login-throttle";

export const POST = withApiHandler(async (request: Request) => {
  const input = await parseJsonBody(request, loginSchema);
  await consumeLoginAttempt(input.email);
  return successResponse(await login(input));
});
