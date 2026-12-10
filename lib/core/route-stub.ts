import "server-only";
import { withApiHandler } from "@/lib/core/api-handler";
import { NotImplementedError } from "@/lib/core/errors";

export function routeStub(method: string, path: string) {
  return withApiHandler(async () => {
    throw new NotImplementedError(`${method} ${path} belum diimplementasikan.`);
  });
}
