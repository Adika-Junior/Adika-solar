import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { User } from "@adika-solar/shared";
import {
  api,
  setAccessToken,
  setAuthFailureHandler,
  getPersistedRefreshToken,
  persistRefreshToken,
  clearPersistedRefreshToken,
} from "../api/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const me = await api.users.getMe();
    setUser(me);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));

    (async () => {
      try {
        const stored = await getPersistedRefreshToken();
        if (!stored) {
          setLoading(false);
          return;
        }
        const res = await api.auth.refresh(stored);
        setAccessToken(res.accessToken);
        await persistRefreshToken(res.refreshToken);
        await refreshUser();
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();

    return () => setAuthFailureHandler(null);
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login(email, password);
    setAccessToken(res.accessToken);
    await persistRefreshToken(res.refreshToken);
    setUser(res.user);
  }, []);

  const signup = useCallback(
    async (payload: { name: string; email: string; password: string; phone: string }) => {
      const res = await api.auth.signup(payload);
      setAccessToken(res.accessToken);
      await persistRefreshToken(res.refreshToken);
      setUser(res.user);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      const stored = await getPersistedRefreshToken();
      await api.auth.logout(stored ?? undefined);
    } finally {
      setAccessToken(null);
      await clearPersistedRefreshToken();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
