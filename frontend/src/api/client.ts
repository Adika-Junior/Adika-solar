import { createApiClient, createApi, type AuthTokens } from "@adika-solar/shared";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

let currentAccessToken: string | null = null;
let onAuthFailureHandler: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  currentAccessToken = token;
}

export function setAuthFailureHandler(handler: (() => void) | null) {
  onAuthFailureHandler = handler;
}

const axiosClient = createApiClient({
  baseURL: BASE_URL,
  // The refresh token travels via an httpOnly cookie set by the backend —
  // the web app never touches it directly.
  withCredentials: true,
  getAccessToken: () => currentAccessToken,
  onTokensRefreshed: (tokens: AuthTokens) => {
    currentAccessToken = tokens.accessToken;
  },
  onAuthFailure: () => {
    currentAccessToken = null;
    onAuthFailureHandler?.();
  },
});

export const api = createApi(axiosClient);
