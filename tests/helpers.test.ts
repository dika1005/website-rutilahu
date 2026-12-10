import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { SignJWT } from "jose";
import { z } from "zod";
import { redirect } from "next/navigation";

mock.module("server-only", () => ({}));

const { signAccessToken, verifyAccessToken } = await import("../lib/jwt");
const { hashPassword, verifyPassword } = await import("../lib/password");
const { parseId, parseJsonBody } = await import("../lib/validation");
const { parsePagination, paginationMeta } = await import("../lib/pagination");
const { successResponse, noContentResponse } = await import("../lib/response");
const { handleApiError, withApiHandler } = await import("../lib/api-handler");
const { ForbiddenError, UnauthorizedError } = await import("../lib/errors");
const { Prisma } = await import("../generated/prisma/client");

const originalEnv = { ...process.env };
afterEach(() => {
  mock.restore();
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key];
  }
  Object.assign(process.env, originalEnv);
});

function jwtEnv() {
  process.env.JWT_SECRET = "test-secret-32-bytes-long-1234567890";
  process.env.JWT_ISSUER = "rutilahu-api";
  process.env.JWT_AUDIENCE = "rutilahu-web";
  process.env.JWT_TTL_SECONDS = "900";
}

describe("JWT", () => {
  test("memeriksa subject dan menolak token yang diubah", async () => {
    jwtEnv();
    const { token, expiresIn } = await signAccessToken(12);
    expect(expiresIn).toBe(900);
    expect((await verifyAccessToken(token)).userId).toBe(12);
    const segments = token.split(".");
    segments[1] = Buffer.from(JSON.stringify({ sub: "999" })).toString("base64url");
    await expect(verifyAccessToken(segments.join("."))).rejects.toBeInstanceOf(UnauthorizedError);
  });

  test("menolak token kedaluwarsa dan audience salah", async () => {
    jwtEnv();
    for (const [audience, expiry] of [["rutilahu-web", "-1s"], ["other-app", "15m"]]) {
      const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setSubject("1").setJti("test").setIssuer("rutilahu-api").setAudience(audience)
        .setIssuedAt().setExpirationTime(expiry)
        .sign(new TextEncoder().encode(process.env.JWT_SECRET));
      await expect(verifyAccessToken(token)).rejects.toBeInstanceOf(UnauthorizedError);
    }
  });

  test("konfigurasi JWT tidak menampilkan secret di pesan error", async () => {
    process.env.JWT_SECRET = "too-short";
    await expect(signAccessToken(1)).rejects.toThrow("JWT_SECRET");
    await expect(signAccessToken(1)).rejects.not.toThrow("too-short");
  });
});

test("hash bersalt, password salah, dan hash rusak", async () => {
  const password = "password pengujian 123";
  const hash = await hashPassword(password);
  expect(await hashPassword(password)).not.toBe(hash);
  expect(await verifyPassword(password, hash)).toBe(true);
  expect(await verifyPassword("password keliru", hash)).toBe(false);
  expect(await verifyPassword(password, "scrypt$broken")).toBe(false);
  await expect(hashPassword("pendek")).rejects.toThrow();
});

test("paginasi dan ID menolak input yang tidak valid", () => {
  expect(parsePagination(new URLSearchParams())).toEqual({ page: 1, limit: 20, skip: 0, take: 20 });
  const pagination = parsePagination(new URLSearchParams("page=3&limit=10"));
  expect(pagination.skip).toBe(20);
  expect(paginationMeta(25, pagination)).toEqual({ page: 3, limit: 10, total: 25, totalPages: 3 });
  for (const query of ["page=-1", "page=1.5", "limit=101", "limit=", "page=1e2"]) {
    expect(() => parsePagination(new URLSearchParams(query))).toThrow();
  }
  for (const value of ["0", "-1", "1.5", "2147483648", "12abc"]) {
    expect(() => parseId(value)).toThrow();
  }
  expect(parseId("101")).toBe(101);
});

test("JSON rusak, tipe konten, dan validasi menghasilkan status berbeda", async () => {
  const handler = withApiHandler(async (request: Request) =>
    successResponse(await parseJsonBody(request, z.object({ nama: z.string() }))));
  for (const [body, contentType, status] of [
    ["{", "application/json", 400],
    ["{}", "text/plain", 415],
    ["{}", "application/json", 422],
    ['{"nama":"Petugas"}', "application/json; charset=utf-8", 200],
  ] as const) {
    const result = await handler(new Request("http://localhost", { method: "POST", body, headers: { "Content-Type": contentType } }));
    expect(result.status).toBe(status);
    expect(result.headers.get("Cache-Control")).toBe("no-store");
  }
});

test("error internal dan Prisma tidak membocorkan pesan sensitif", async () => {
  spyOn(console, "error").mockImplementation(() => {});
  const internal = handleApiError(new Error("password=rahasia"));
  expect(internal.status).toBe(500);
  expect(await internal.text()).not.toContain("rahasia");
  for (const [code, status] of [["P2002", 409], ["P2003", 409], ["P2025", 404]] as const) {
    const response = handleApiError(new Prisma.PrismaClientKnownRequestError("rahasia", { code, clientVersion: "7" }));
    expect(response.status).toBe(status);
    expect(await response.text()).not.toContain("rahasia");
  }
  expect(noContentResponse().status).toBe(204);
  expect(await noContentResponse().text()).toBe("");
});

test("wrapper meneruskan control flow Next.js tanpa mengubahnya menjadi 500", async () => {
  const handler = withApiHandler(async () => redirect("/login"));
  await expect(handler()).rejects.toThrow("NEXT_REDIRECT");
});

test("akun nonaktif dan perubahan role dicek melalui database", async () => {
  jwtEnv();
  Object.assign(process.env, {
    DATABASE_HOST: "localhost", DATABASE_USER: "test", DATABASE_PASSWORD: "test", DATABASE_NAME: "test",
  });
  const findUnique = mock();
  const findSession = mock();
  const createSession = mock();
  const revokeSession = mock();
  mock.module("../lib/db/prisma", () => ({ prisma: {
    user: { findUnique },
    session: { findUnique: findSession, create: createSession, updateMany: revokeSession },
  } }));
  const { requireRole, requireUser } = await import("../lib/auth");
  const { login, logout } = await import("../lib/modules/auth/auth.service");
  const { token } = await signAccessToken(1);
  const request = new Request("http://localhost", { headers: { Authorization: `Bearer ${token}` } });
  const user = { id: 1, nama: "Petugas", email: "test@example.com", role: "PETUGAS" as const, aktif: true };
  const session = { userId: 1, expiresAt: new Date(Date.now() + 900_000), revokedAt: null };
  findSession.mockResolvedValue(session);
  findUnique.mockResolvedValue(user as never);
  expect((await requireRole(request, "PETUGAS", "ADMIN")).id).toBe(1);
  await expect(requireRole(request, "ADMIN")).rejects.toBeInstanceOf(ForbiddenError);
  findUnique.mockResolvedValue({ ...user, role: "ADMIN" });
  expect((await requireRole(request, "ADMIN")).role).toBe("ADMIN");
  findUnique.mockResolvedValue({ ...user, aktif: false } as never);
  await expect(requireUser(request)).rejects.toBeInstanceOf(UnauthorizedError);
  findUnique.mockResolvedValue(user);
  for (const invalid of [null, { ...session, userId: 2 }, { ...session, revokedAt: new Date() },
    { ...session, expiresAt: new Date(Date.now() - 1000) }]) {
    findSession.mockResolvedValue(invalid);
    await expect(requireUser(request)).rejects.toBeInstanceOf(UnauthorizedError);
  }
  findSession.mockResolvedValue(session);
  findUnique.mockResolvedValue(null);
  await expect(requireUser(request)).rejects.toBeInstanceOf(UnauthorizedError);
  findUnique.mockClear();
  await expect(requireUser(new Request("http://localhost"))).rejects.toBeInstanceOf(UnauthorizedError);
  expect(findUnique).not.toHaveBeenCalled();

  const password = "password pengujian 123";
  const passwordHash = await hashPassword(password);
  findUnique.mockResolvedValue({ ...user, passwordHash });
  createSession.mockResolvedValue({});
  const result = await login({ email: user.email, password });
  const claims = await verifyAccessToken(result.token);
  expect(createSession).toHaveBeenCalledWith({
    data: { id: claims.tokenId, userId: user.id, expiresAt: new Date(claims.expiresAt * 1000) },
    select: { id: true, expiresAt: true },
  });
  expect(result).not.toHaveProperty("tokenId");
  expect(result.user).not.toHaveProperty("passwordHash");

  findSession.mockResolvedValue(session);
  const loggedInRequest = new Request("http://localhost", { headers: { Authorization: `Bearer ${result.token}` } });
  expect((await requireUser(loggedInRequest)).id).toBe(1);
  revokeSession.mockImplementation(async () => {
    findSession.mockResolvedValue({ ...session, revokedAt: new Date() });
    return { count: 1 };
  });
  await logout(result.token);
  expect(revokeSession).toHaveBeenCalledWith({
    where: { id: claims.tokenId, userId: 1, revokedAt: null }, data: { revokedAt: expect.any(Date) },
  });
  await expect(requireUser(loggedInRequest)).rejects.toBeInstanceOf(UnauthorizedError);

  createSession.mockClear();
  await expect(login({ email: user.email, password: "salah" })).rejects.toBeInstanceOf(UnauthorizedError);
  findUnique.mockResolvedValue({ ...user, passwordHash, aktif: false });
  await expect(login({ email: user.email, password })).rejects.toBeInstanceOf(UnauthorizedError);
  expect(createSession).not.toHaveBeenCalled();
  findUnique.mockResolvedValue({ ...user, passwordHash });
  createSession.mockRejectedValue(new Error("database unavailable"));
  await expect(login({ email: user.email, password })).rejects.toThrow("database unavailable");
});
