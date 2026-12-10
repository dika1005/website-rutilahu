export type Role = "PETUGAS" | "ADMIN";
export type AuthUser = { id: number; nama: string; email: string; role: Role };
export type CurrentUser = AuthUser & { aktif: boolean };
export type LoginInput = { email: string; password: string };
export type LoginResult = {
  token: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: AuthUser;
};
