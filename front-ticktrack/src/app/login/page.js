"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const data = await login(email, password);
      const roles = data.user?.roles || [];
      const isAdmin = (Array.isArray(roles) && roles.includes('admin')) ||
                      (typeof roles === 'object' && Object.values(roles).includes('admin'));
      
      if (isAdmin) {
        router.push('/admin');
      } else {
        router.push('/colaborador');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciais inválidas. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-white">
        <div className="w-full max-w-md mx-auto">
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="flex items-center justify-center bg-neutral-950 text-white w-12 h-12 rounded-xl font-black text-xl tracking-tighter shadow-sm">
                CF
              </div>
              <div className="text-xl font-black tracking-tight text-neutral-900 leading-none">
                MOEMA
                <span className="block text-[10px] font-semibold text-neutral-500 tracking-widest mt-0.5">CROSSFIT</span>
              </div>
            </div>
            <h1 className="text-3xl font-black text-neutral-900 tracking-tight">SEJA BEM-VINDO</h1>
            <p className="text-neutral-500 mt-2 text-sm">Acesse sua conta para registrar seu ponto</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-neutral-400"
                placeholder="seu@email.com"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">Senha</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-neutral-400"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full bg-neutral-950 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-neutral-800 focus:ring-4 focus:ring-neutral-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer mt-2"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : 'Entrar'}
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-850 to-neutral-950">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-6">
                <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 44V16L20 30L28 10L36 30L44 16V44" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="text-white text-2xl font-bold tracking-tight">TickTrack</h2>
              <p className="text-white/60 mt-2 text-sm font-medium">Sistema de Ponto Eletrônico</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
