import "server-only";
import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify, errors } from "jose";
import { getJwtEnv } from "@/lib/core/env";
import { UnauthorizedError } from "@/lib/core/errors";

export async function signAccessToken(userId: number) {
  if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) throw new RangeError("ID pengguna tidak valid.");
  const env = getJwtEnv();
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(userId))
    .setJti(randomUUID())
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${env.JWT_TTL_SECONDS}s`)
    .sign(new TextEncoder().encode(env.JWT_SECRET));
  return { token, tokenType: "Bearer" as const, expiresIn: env.JWT_TTL_SECONDS };
}

export async function verifyAccessToken(token: string) {
  const env = getJwtEnv();
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(env.JWT_SECRET), {
      algorithms: ["HS256"], typ: "JWT", issuer: env.JWT_ISSUER, audience: env.JWT_AUDIENCE,
      requiredClaims: ["sub", "iat", "exp", "jti"], maxTokenAge: env.JWT_TTL_SECONDS,
    });
    if (!payload.sub || !/^[1-9]\d*$/.test(payload.sub) ||
        !Number.isSafeInteger(Number(payload.sub)) || Number(payload.sub) > 2147483647 ||
        typeof payload.jti !== "string" || !payload.jti) throw new UnauthorizedError();
    return { userId: Number(payload.sub), tokenId: payload.jti, expiresAt: payload.exp! };
  } catch (error) {
    if (error instanceof errors.JOSEError || error instanceof UnauthorizedError) throw new UnauthorizedError();
    throw error;
  }
}
