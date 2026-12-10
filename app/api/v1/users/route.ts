import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseJsonBody } from "@/lib/core/validation";
import { parsePagination, paginationMeta } from "@/lib/core/pagination";
import { listUsers } from "@/lib/modules/users/user.repository";
import { createUser } from "@/lib/modules/users/user.service";
import { createUserSchema } from "@/lib/modules/users/user.schema";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  const p = parsePagination(new URL(request.url).searchParams);
  const [users, total] = await listUsers(p.skip, p.take);
  return successResponse(users, { meta: paginationMeta(total, p) });
});
export const POST = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  return successResponse(await createUser(await parseJsonBody(request, createUserSchema)), { status: 201 });
});
