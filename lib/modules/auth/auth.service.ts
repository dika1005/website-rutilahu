import "server-only";
import { UnauthorizedError } from "@/lib/core/errors";
import { signAccessToken, verifyAccessToken } from "@/lib/core/jwt";
import { verifyPassword } from "@/lib/core/password";
import { createSession, findUserForLogin, revokeSession } from "@/lib/modules/auth/auth.repository";
import type { LoginInput } from "@/lib/modules/auth/auth.schema";

export async function login(input: LoginInput) {
  const user = await findUserForLogin(input.email);
  const fallbackHash = "scrypt$32768$8$1$" + "0".repeat(32) + "$" + "0".repeat(128);
  const validPassword = await verifyPassword(input.password, user?.passwordHash ?? fallbackHash);

  if (!user || !user.aktif || !validPassword) throw new UnauthorizedError("Email atau password salah.");

  const accessToken = await signAccessToken(user.id);
  await createSession({
    id: accessToken.tokenId,
    userId: user.id,
    expiresAt: accessToken.expiresAt,
  });
  return {
    token: accessToken.token,
    tokenType: accessToken.tokenType,
    expiresIn: accessToken.expiresIn,
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  };
}

export async function logout(token: string) {
  const { userId, tokenId } = await verifyAccessToken(token);
  await revokeSession({ id: tokenId, userId });
}
