import "server-only";
import { UnauthorizedError } from "@/lib/core/errors";
import { signAccessToken } from "@/lib/core/jwt";
import { verifyPassword } from "@/lib/core/password";
import { findUserForLogin } from "@/lib/modules/auth/auth.repository";
import type { LoginInput } from "@/lib/modules/auth/auth.schema";

export async function login(input: LoginInput) {
  const user = await findUserForLogin(input.email);
  const validPassword = user ? await verifyPassword(input.password, user.passwordHash) : false;

  if (!user || !user.aktif || !validPassword) throw new UnauthorizedError("Email atau password salah.");

  const accessToken = await signAccessToken(user.id);
  return {
    ...accessToken,
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  };
}
