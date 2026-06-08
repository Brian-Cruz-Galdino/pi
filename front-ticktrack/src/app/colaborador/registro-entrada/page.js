"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getEmployees, createTimeEntry } from '@/lib/api';

export default function RegistroEntradaPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [employee, setEmployee] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentDate] = useState(new Date());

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

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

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
        type: 'entry',
        recorded_at: now.toISOString(),
        source: 'web',
      });
      router.push('/colaborador/registro-confirmado?type=entrada');
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao registrar entrada.');
    } finally {
      setIsLoading(false);
    }
  };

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
            <h1 className="text-xl font-bold text-neutral-900">Registrar Ponto de Entrada</h1>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="entry-date" className="block text-sm font-medium text-neutral-700 mb-1.5">Data</label>
              <input
                id="entry-date"
                type="text"
                value={formatDate(currentDate)}
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
            <div>
              <label htmlFor="entry-time" className="block text-sm font-medium text-neutral-700 mb-1.5">Entrada</label>
              <input
                id="entry-time"
                type="text"
                value={formatTime(currentDate)}
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="entry-schedule" className="block text-sm font-medium text-neutral-700 mb-1.5">Horário</label>
              <input
                id="entry-schedule"
                type="text"
                value={employee?.work_schedule?.name || 'Carregando...'}
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
            <div>
              <label htmlFor="entry-station" className="block text-sm font-medium text-neutral-700 mb-1.5">Estação</label>
              <input
                id="entry-station"
                type="text"
                value="Recepção Principal"
                readOnly
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700"
              />
            </div>
          </div>

          <button
            id="entry-submit"
            type="submit"
            disabled={isLoading || !employee}
            className="w-full bg-neutral-900 text-white py-3 rounded-lg font-semibold text-sm hover:bg-neutral-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Registrando...
              </span>
            ) : 'Registrar Entrada'}
          </button>
        </form>
      </div>
    </div>
  );
}
