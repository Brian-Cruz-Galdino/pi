"use client";

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/contexts/AuthContext';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useRequireAuth(redirectTo = '/login') {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && !auth.isAuthenticated && redirectTo) {
      router.push(redirectTo);
    }
  }, [auth.loading, auth.isAuthenticated, router, redirectTo]);

  return auth;
}

export function useRequireAdmin(redirectTo = '/colaborador') {
  const auth = useRequireAuth('/login');
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && auth.isAuthenticated && !auth.isAdmin) {
      router.push(redirectTo);
    }
  }, [auth.loading, auth.isAuthenticated, auth.isAdmin, router, redirectTo]);

  return auth;
}
