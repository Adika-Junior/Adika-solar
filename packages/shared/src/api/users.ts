import type { AxiosInstance } from "axios";
import type { User } from "../types";

export const createUsersApi = (client: AxiosInstance) => ({
  getMe: () => client.get<User>("/api/users/me").then((r) => r.data),

  updateMe: (
    payload: Partial<Pick<User, "name" | "phone">> & {
      password?: string;
      currentPassword?: string;
    }
  ) => client.put<{ message: string; user: User }>("/api/users/me", payload).then((r) => r.data),

  list: (params?: { role?: string; status?: string; search?: string }) =>
    client.get<User[]>("/api/users", { params }).then((r) => r.data),

  getClients: () => client.get<User[]>("/api/users/clients").then((r) => r.data),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role?: "client" | "technician" | "manager";
  }) => client.post("/api/users/register", payload).then((r) => r.data),

  updateStatus: (id: string, is_active: boolean) =>
    client.patch(`/api/users/${id}/status`, { is_active }).then((r) => r.data),

  remove: (id: string) => client.delete(`/api/users/${id}`).then((r) => r.data),
});
