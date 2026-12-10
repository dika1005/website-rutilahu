import type { AuthUser, Role } from "./auth";

export type User = AuthUser & { aktif: boolean; createdAt: string };
export type CreateUserInput = { nama: string; email: string; password: string; role: Role };
export type UpdateUserInput = Partial<CreateUserInput> & { aktif?: boolean };
