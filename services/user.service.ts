import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationParams, RequestOptions } from "@/types/api";
import type { CreateUserInput, UpdateUserInput, User } from "@/types/user";

export const userService = {
  list: (params: PaginationParams = {}, options?: RequestOptions) =>
    apiClient.list<User>(endpoints.users.list, { ...options, query: params }),
  create: (input: CreateUserInput, options?: RequestOptions) =>
    apiClient.request<User>(endpoints.users.list, { ...options, method: "POST", body: input }),
  update: (id: number, input: UpdateUserInput, options?: RequestOptions) =>
    apiClient.request<User>(endpoints.users.detail(id), { ...options, method: "PUT", body: input }),
  async deactivate(id: number, options?: RequestOptions): Promise<void> {
    await apiClient.request<void>(endpoints.users.detail(id), { ...options, method: "DELETE" });
  },
};
