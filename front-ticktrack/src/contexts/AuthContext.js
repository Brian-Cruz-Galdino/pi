"use client";

import { createContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout, getMe } from '@/lib/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const userData = await getMe();
      setUser(userData);
      return userData;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleLogin = async (email, password) => {
    const data = await apiLogin(email, password);
    setUser(data.user);
    return data;
  };

  const handleLogout = async () => {
    await apiLogout();
    setUser(null);
  };

  const isAdmin = !!(user?.roles && (
    (Array.isArray(user.roles) && user.roles.includes('admin')) ||
    (typeof user.roles === 'object' && Object.values(user.roles).includes('admin'))
  ));

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin,
    login: handleLogin,
    logout: handleLogout,
    fetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
