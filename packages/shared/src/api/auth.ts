import type { AxiosInstance } from "axios";
import type { AuthResponse, ApiEnvelope } from "../types";

export const createAuthApi = (client: AxiosInstance) => ({
  login: (email: string, password: string) =>
    client.post<AuthResponse>("/api/auth/login", { email, password }).then((r) => r.data),

  signup: (payload: { name: string; email: string; password: string; phone: string }) =>
    client.post<AuthResponse>("/api/auth/signup", payload).then((r) => r.data),

  refresh: (refreshToken?: string) =>
    client
      .post<AuthResponse>("/api/auth/refresh", refreshToken ? { refreshToken } : {})
      .then((r) => r.data),

  logout: (refreshToken?: string) =>
    client
      .post<ApiEnvelope<never>>("/api/auth/logout", refreshToken ? { refreshToken } : {})
      .then((r) => r.data),

  forgotPassword: (email: string) =>
    client.post<ApiEnvelope<never>>("/api/auth/forgot-password", { email }).then((r) => r.data),

  resetPassword: (token: string, password: string) =>
    client
      .post<ApiEnvelope<never>>("/api/auth/reset-password", { token, password })
      .then((r) => r.data),
});
