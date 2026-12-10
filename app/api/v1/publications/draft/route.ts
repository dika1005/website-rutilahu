import { withApiHandler } from "@/lib/core/api-handler";
import { successResponse } from "@/lib/core/response";
import { requireRole } from "@/lib/core/auth";
import { parseId, parseJsonBody } from "@/lib/core/validation";
import { listDrafts } from "@/lib/modules/publications/publication.repository";
import { createDraft } from "@/lib/modules/publications/publication.service";
import { draftSchema } from "@/lib/modules/publications/publication.schema";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  const raw = new URL(request.url).searchParams.get("dataset_id");
  return successResponse(await listDrafts(raw === null ? undefined : parseId(raw)));
});
export const POST = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  const input = await parseJsonBody(request, draftSchema);
  return successResponse(await createDraft(input.dataset_id), { status: 201 });
});
