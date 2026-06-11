"use client";

import { useState, useEffect } from 'react';
import { User, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getEmployees, updateUser } from '@/lib/api';

export default function PerfilPage() {
  const { user, fetchUser } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [form, setForm] = useState({
    name: '',
    social_name: '',
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        social_name: user.social_name || '',
        email: user.email || '',
        password: '',
      });
    }
  }, [user]);

  useEffect(() => {
    async function loadEmployee() {
      try {
        const data = await getEmployees();
        const employees = data.data || data;
        const found = employees.find(emp => emp.user?.id === user?.id || emp.user_id === user?.id);
        if (found) setEmployee(found);
      } catch {
        setEmployee(null);
      }
    }
    if (user) loadEmployee();
  }, [user]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');
    try {
      const updateData = {
        name: form.name,
        social_name: form.social_name,
        email: form.email,
      };
      if (form.password) {
        updateData.password = form.password;
      }
      await updateUser(user.id, updateData);
      await fetchUser();
      setForm(prev => ({ ...prev, password: '' }));
      setSuccess('Dados atualizados com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao atualizar dados.');
    } finally {
      setIsLoading(false);
    }
  };

  const displayName = user?.social_name || user?.name || 'Usuário';

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="w-full bg-white rounded-2xl border border-neutral-100 shadow-sm p-8">
        <div className="flex flex-col items-center mb-10 pb-8 border-b border-neutral-100">
          <div className="w-24 h-24 rounded-full bg-neutral-50 border-4 border-white shadow-md flex items-center justify-center mb-4 text-neutral-400">
            <User size={44} className="text-neutral-500" />
          </div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight">{displayName}</h2>
          {employee?.position && (
            <span className="mt-2 px-3 py-1 bg-neutral-100 text-neutral-700 text-xs font-semibold rounded-full uppercase tracking-wider">
              {employee.position}
            </span>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm mb-6 shadow-sm flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm mb-6 shadow-sm flex items-center gap-2">
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Nome Completo</label>
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label htmlFor="profile-social-name" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Nome Social</label>
              <input
                id="profile-social-name"
                type="text"
                value={form.social_name}
                onChange={(e) => handleChange('social_name', e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder="Opcional"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Email</label>
              <input
                id="profile-email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label htmlFor="profile-password" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Nova Senha <span className="text-neutral-400 font-normal normal-case">(deixe em branco para manter)</span>
              </label>
              <input
                id="profile-password"
                type="password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="••••••••"
                minLength={6}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label htmlFor="profile-cpf" className="block text-xs font-bold uppercase tracking-wider text-neutral-450 mb-2">CPF</label>
              <input
                id="profile-cpf"
                type="text"
                value={employee?.cpf || ''}
                readOnly
                className="w-full px-4 py-3 bg-neutral-100 border border-neutral-200 rounded-xl text-sm text-neutral-500 cursor-not-allowed select-none"
              />
            </div>
            <div>
              <label htmlFor="profile-position" className="block text-xs font-bold uppercase tracking-wider text-neutral-450 mb-2">Cargo</label>
              <input
                id="profile-position"
                type="text"
                value={employee?.position || ''}
                readOnly
                className="w-full px-4 py-3 bg-neutral-100 border border-neutral-200 rounded-xl text-sm text-neutral-500 cursor-not-allowed select-none"
              />
            </div>
            <div>
              <label htmlFor="profile-hired" className="block text-xs font-bold uppercase tracking-wider text-neutral-450 mb-2">Data de Admissão</label>
              <input
                id="profile-hired"
                type="text"
                value={employee?.hired_at ? new Date(employee.hired_at).toLocaleDateString('pt-BR') : ''}
                readOnly
                className="w-full px-4 py-3 bg-neutral-100 border border-neutral-200 rounded-xl text-sm text-neutral-500 cursor-not-allowed select-none"
              />
            </div>
            <div>
              <label htmlFor="profile-schedule" className="block text-xs font-bold uppercase tracking-wider text-neutral-450 mb-2">Escala de Trabalho</label>
              <input
                id="profile-schedule"
                type="text"
                value={employee?.work_schedule?.name || ''}
                readOnly
                className="w-full px-4 py-3 bg-neutral-100 border border-neutral-200 rounded-xl text-sm text-neutral-500 cursor-not-allowed select-none"
              />
            </div>
          </div>

          <div className="flex justify-center pt-6">
            <button
              id="profile-submit"
              type="submit"
              disabled={isLoading}
              className="bg-neutral-950 text-white px-16 py-3.5 rounded-xl font-bold text-sm hover:bg-neutral-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Salvando...
                </span>
              ) : 'Atualizar Dados'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
