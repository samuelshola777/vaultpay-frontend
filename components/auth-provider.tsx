"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest, jsonBody } from "@/lib/api";
import type { AuthPayload, User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<User | null>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshProfile = useCallback(async () => {
    try {
      const response = await apiRequest<User>("/api/v1/users/private/profile");
      setUser(response.data);
      return response.data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);
  useEffect(() => {
    let active = true;
    apiRequest<User>("/api/v1/users/private/profile")
      .then((response) => {
        if (active) setUser(response.data);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const login = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<AuthPayload>(
      "/api/v1/users/public/login",
      { method: "POST", body: jsonBody({ email, password }) },
    );
    setUser(response.data.user);
    return response.data.user;
  }, []);
  const logout = useCallback(async () => {
    try {
      await apiRequest<void>("/api/v1/users/private/logout", {
        method: "POST",
      });
    } finally {
      setUser(null);
    }
  }, []);
  const value = useMemo(
    () => ({ user, loading, login, logout, refreshProfile }),
    [user, loading, login, logout, refreshProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
