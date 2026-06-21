import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { saveToken, loadToken, clearToken } from "./storage";

type User = { id: string; name: string; email: string };
type AuthState = {
  user: User | null;
  loading: boolean;
  signup: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await loadToken();
      if (token) {
        try {
          const me = await api<{ user: User }>("/api/me", { token });
          setUser(me.user);
        } catch {
          await clearToken();
        }
      }
      setLoading(false);
    })();
  }, []);

  async function signup(name: string, email: string, password: string, confirmPassword: string) {
    const res = await api<{ token: string; user: User }>("/api/auth/signup", {
      method: "POST",
      body: { name, email, password, confirmPassword },
    });
    await saveToken(res.token);
    setUser(res.user);
  }

  async function login(email: string, password: string) {
    const res = await api<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    await saveToken(res.token);
    setUser(res.user);
  }

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {}
    await clearToken();
    setUser(null);
  }

  return <Ctx.Provider value={{ user, loading, signup, login, logout }}>{children}</Ctx.Provider>;
}
