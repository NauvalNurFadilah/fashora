import React, { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import type { User } from '../types/user';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    () =>
      localStorage.getItem('fashora_token') ||
      sessionStorage.getItem('fashora_token')
  );
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const savedToken =
      localStorage.getItem('fashora_token') ||
      sessionStorage.getItem('fashora_token');
    if (!savedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    try {
      const me = await authService.getMe();
      setUser(me);
      setToken(savedToken);
    } catch {
      localStorage.removeItem('fashora_token');
      sessionStorage.removeItem('fashora_token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, rememberMe = true) => {
    const res = await authService.login({ email, password, rememberMe });
    if (rememberMe) {
      localStorage.setItem('fashora_token', res.data.token);
      sessionStorage.removeItem('fashora_token');
    } else {
      sessionStorage.setItem('fashora_token', res.data.token);
      localStorage.removeItem('fashora_token');
    }
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) => {
    const res = await authService.register(payload);
    localStorage.setItem('fashora_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    const savedToken =
      localStorage.getItem('fashora_token') ||
      sessionStorage.getItem('fashora_token');
    if (savedToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${savedToken}`,
        },
        keepalive: true,
      }).catch(() => {});
    }
    localStorage.removeItem('fashora_token');
    sessionStorage.removeItem('fashora_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
