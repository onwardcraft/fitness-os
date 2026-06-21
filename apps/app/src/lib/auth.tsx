import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { saveToken, loadToken, clearToken } from "./storage";

type User = { id: string; name: string; email: string };
type Settings = { onboardingDone?: number } & Record<string, any>;
type AuthState = {
  user: User | null;
  settings: Settings | null;
  needsOnboarding: boolean;
  loading: boolean;
  signup: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadMe(token?: string) {
    const me = await api<{ user: User; settings: Settings }>("/api/me", token ? { token } : {});
    setUser(me.user);
    setSettings(me.settings ?? null);
  }

  useEffect(() => {
    (async () => {
      const token = await loadToken();
      if (token) {
        try {
          await loadMe(token);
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
    await loadMe(res.token);
  }

  async function login(email: string, password: string) {
    const res = await api<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    await saveToken(res.token);
    await loadMe(res.token);
  }

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {}
    await clearToken();
    setUser(null);
    setSettings(null);
  }

  const needsOnboarding = !!user && !!settings && !settings.onboardingDone;

  return (
    <Ctx.Provider value={{ user, settings, needsOnboarding, loading, signup, login, logout, refresh: () => loadMe() }}>
      {children}
    </Ctx.Provider>
  );
}
