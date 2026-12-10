import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/types/api";
import type { CurrentUser, LoginInput, LoginResult } from "@/types/auth";

export const authService = {
  login: (input: LoginInput, options?: RequestOptions) =>
    apiClient.request<LoginResult>(endpoints.auth.login, { ...options, method: "POST", body: input, auth: false }),
  me: (options?: RequestOptions) => apiClient.request<CurrentUser>(endpoints.auth.me, options),
  async logout(options?: RequestOptions): Promise<void> {
    await apiClient.request<void>(endpoints.auth.logout, { ...options, method: "POST" });
  },
};
