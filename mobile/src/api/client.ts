import * as Keychain from "react-native-keychain";
import { createApiClient, createApi, type AuthTokens } from "@adika-solar/shared";

// Android emulator's loopback to the host machine; iOS simulator can reach
// localhost directly. A real device needs the host's LAN IP instead.
export const BASE_URL = "http://10.0.2.2:5000";

const KEYCHAIN_SERVICE = "adika-solar-refresh-token";

let currentAccessToken: string | null = null;
let onAuthFailureHandler: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  currentAccessToken = token;
}

export function setAuthFailureHandler(handler: (() => void) | null) {
  onAuthFailureHandler = handler;
}

// The refresh token is long-lived and grants a new session on its own, so it
// goes in the OS-backed secure storage (Keychain/Keystore), never AsyncStorage.
export async function persistRefreshToken(token: string): Promise<void> {
  await Keychain.setGenericPassword("refreshToken", token, { service: KEYCHAIN_SERVICE });
}

export async function getPersistedRefreshToken(): Promise<string | null> {
  const creds = await Keychain.getGenericPassword({ service: KEYCHAIN_SERVICE });
  return creds ? creds.password : null;
}

export async function clearPersistedRefreshToken(): Promise<void> {
  await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
}

const axiosClient = createApiClient({
  baseURL: BASE_URL,
  withCredentials: false,
  getAccessToken: () => currentAccessToken,
  getRefreshToken: () => getPersistedRefreshToken(),
  onTokensRefreshed: async (tokens: AuthTokens) => {
    currentAccessToken = tokens.accessToken;
    await persistRefreshToken(tokens.refreshToken);
  },
  onAuthFailure: async () => {
    currentAccessToken = null;
    await clearPersistedRefreshToken();
    onAuthFailureHandler?.();
  },
});

export const api = createApi(axiosClient);
