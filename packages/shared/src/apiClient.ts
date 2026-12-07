import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import type { AuthTokens } from "./types";

export interface ApiClientConfig {
  baseURL: string;
  // Web sends the refresh token via an httpOnly cookie (withCredentials: true).
  // Mobile has no cookie jar, so it must supply/read the refresh token itself.
  withCredentials?: boolean;
  getAccessToken: () => string | null | Promise<string | null>;
  getRefreshToken?: () => string | null | Promise<string | null>;
  onTokensRefreshed: (tokens: AuthTokens) => void | Promise<void>;
  onAuthFailure: () => void | Promise<void>;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export function createApiClient(config: ApiClientConfig): AxiosInstance {
  const client = axios.create({
    baseURL: config.baseURL,
    withCredentials: config.withCredentials ?? false,
  });

  client.interceptors.request.use(async (reqConfig) => {
    const token = await config.getAccessToken();
    if (token) {
      reqConfig.headers.set("Authorization", `Bearer ${token}`);
    }
    return reqConfig;
  });

  // Concurrent 401s should trigger exactly one refresh call, not one per request.
  let refreshPromise: Promise<AuthTokens | null> | null = null;

  async function refreshTokens(): Promise<AuthTokens | null> {
    try {
      const refreshToken = config.getRefreshToken ? await config.getRefreshToken() : undefined;
      const { data } = await axios.post(
        `${config.baseURL}/api/auth/refresh`,
        refreshToken ? { refreshToken } : {},
        { withCredentials: config.withCredentials ?? false }
      );
      const tokens: AuthTokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
      await config.onTokensRefreshed(tokens);
      return tokens;
    } catch {
      return null;
    }
  }

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as RetriableConfig | undefined;

      if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;

        if (!refreshPromise) {
          refreshPromise = refreshTokens().finally(() => {
            refreshPromise = null;
          });
        }

        const tokens = await refreshPromise;
        if (tokens) {
          originalRequest.headers.set("Authorization", `Bearer ${tokens.accessToken}`);
          return client(originalRequest);
        }

        await config.onAuthFailure();
      }

      return Promise.reject(error);
    }
  );

  return client;
}
