"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { getEmployees, createTimeEntry } from '@/lib/api';

export default function JustificativaPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [employee, setEmployee] = useState(null);
  const [justificativa, setJustificativa] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!employee) {
      setError('Funcionário não encontrado.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const now = new Date();
      await createTimeEntry({
        employee_id: employee.id,
        type: 'justify',
        recorded_at: now.toISOString(),
        source: 'web',
        justification: justificativa,
      });
      setSuccess(true);
      setTimeout(() => router.push('/colaborador'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao registrar justificativa.');
    } finally {
      setIsLoading(false);
    }
  };

  const displayName = user?.social_name || user?.name || '';

  if (success) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="bg-card rounded-xl border border-border p-12 text-center w-full">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Justificativa Registrada</h1>
          <p className="text-neutral-500 text-sm">Redirecionando para o início...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-card rounded-xl border border-border p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 16V8L8 12L12 4L16 12L20 8V16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">Justificar ou Observar</h1>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="justify-name" className="block text-sm font-medium text-neutral-700 mb-1.5">Aluno</label>
            <input
              id="justify-name"
              type="text"
              value={displayName}
              readOnly
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="justify-admission" className="block text-sm font-medium text-neutral-700 mb-1.5">Admissão</label>
              <input
                id="justify-admission"
                type="text"
                value={employee?.hired_at ? new Date(employee.hired_at).toLocaleDateString('pt-BR') : '—'}
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
            <div>
              <label htmlFor="justify-schedule" className="block text-sm font-medium text-neutral-700 mb-1.5">Horário</label>
              <input
                id="justify-schedule"
                type="text"
                value={employee?.work_schedule?.name || '—'}
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="justify-text" className="block text-sm font-medium text-neutral-700 mb-1.5">Justificativa</label>
            <textarea
              id="justify-text"
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all resize-none"
              placeholder="Descreva o motivo da justificativa..."
              required
            />
          </div>

          <button
            id="justify-submit"
            type="submit"
            disabled={isLoading || !employee}
            className="w-full bg-neutral-900 text-white py-3 rounded-lg font-semibold text-sm hover:bg-neutral-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Registrando...
              </span>
            ) : 'Registrar Justificativa'}
          </button>
        </form>
      </div>
    </div>
  );
}
