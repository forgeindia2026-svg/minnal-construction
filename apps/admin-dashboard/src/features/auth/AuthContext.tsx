import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { cmsApi, REFRESH_STORAGE_KEY, TOKEN_STORAGE_KEY, UserMe } from '../../services/api';

interface AuthContextValue {
  user: UserMe | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    cmsApi
      .me()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(REFRESH_STORAGE_KEY);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await cmsApi.login(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
    localStorage.setItem(REFRESH_STORAGE_KEY, res.refreshToken);
    setUser(res.user);
  };

  const logout = async () => {
    const refresh = localStorage.getItem(REFRESH_STORAGE_KEY);
    if (refresh) {
      try {
        await cmsApi.logout(refresh);
      } catch {
        // ignore logout error
      }
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
