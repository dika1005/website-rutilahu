import "server-only";
import type { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db/prisma";
import { verifyAccessToken } from "@/lib/core/jwt";
import { ForbiddenError, UnauthorizedError } from "@/lib/core/errors";

export function getBearerToken(request: Request) {
  const match = /^Bearer ([^\s]+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) throw new UnauthorizedError();
  return match[1];
}

export async function requireUser(request: Request) {
  const { userId } = await verifyAccessToken(getBearerToken(request));
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, nama: true, email: true, role: true, aktif: true },
  });
  if (!user?.aktif) throw new UnauthorizedError();
  return user;
}

export async function requireRole(request: Request, ...allowedRoles: [Role, ...Role[]]) {
  const user = await requireUser(request);
  if (!allowedRoles.includes(user.role)) throw new ForbiddenError();
  return user;
}
