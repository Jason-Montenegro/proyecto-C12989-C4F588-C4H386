"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi, type SessionUser } from "@/lib/api";

type AuthContextValue = {
  user: SessionUser | null;

  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
// this allows to play the game in single player in the github pages export
const STATIC_ONLY = process.env.NEXT_PUBLIC_STATIC_ONLY === "true";
const GUEST: SessionUser = { username: "Invitado", email: "", role: "player" };

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(
    STATIC_ONLY ? GUEST : null,
  );
  const [loading, setLoading] = useState(!STATIC_ONLY);

  useEffect(() => {
    if (STATIC_ONLY) return;
    authApi
      .session()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { user } = await authApi.login(username, password);
    setUser(user);
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const { user } = await authApi.register(username, email, password);
      setUser(user);
    },
    [],
  );

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => undefined);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
