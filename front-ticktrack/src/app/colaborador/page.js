"use client";

import { useState, useEffect } from 'react';
import { LogIn, LogOut, FileText } from 'lucide-react';
import ActionCard from '@/components/ActionCard';
import { useAuth } from '@/lib/auth';
import { getEmployees } from '@/lib/api';

export default function ColaboradorHome() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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

  const formatTime = (date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  };

  const displayName = employee?.social_name || employee?.name || user?.name || 'Colaborador';

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Bem vindo, {displayName}!</h1>
        <p className="text-neutral-500 capitalize mt-1">{formatDate(currentTime)}</p>
      </div>

      <div className="bg-neutral-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl shadow-black/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="relative z-10">
          <p className="text-neutral-400 text-sm font-medium mb-1">Horas de hoje</p>
          <div className="flex items-baseline gap-3">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">{formatTime(currentTime)}</h2>
            <span className="text-neutral-400 text-sm font-medium">{currentTime.toLocaleDateString('pt-BR')}</span>
          </div>
        </div>
        
        <div className="relative z-10 sm:text-right border-t border-white/10 sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
          <p className="text-neutral-400 text-sm font-medium mb-2">Status Atual</p>
          <div className="flex items-center sm:justify-end gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
            </span>
            <span className="font-semibold text-sm">Em horário de trabalho</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Ações rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ActionCard
            title="Registro Entrada"
            description="Registrar ponto de entrada"
            href="/colaborador/registro-entrada"
            icon={LogIn}
            variant="entry"
          />
          <ActionCard
            title="Justificar Falta"
            description="Enviar justificativa"
            href="/colaborador/justificativa"
            icon={FileText}
            variant="justify"
          />
          <ActionCard
            title="Registro Saída"
            description="Registrar ponto de saída"
            href="/colaborador/registro-saida"
            icon={LogOut}
            variant="exit"
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Últimos registros</h3>
        <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50/50 text-neutral-500 font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">Data</th>
                  <th className="px-6 py-4 whitespace-nowrap">Entrada</th>
                  <th className="px-6 py-4 whitespace-nowrap">Saída</th>
                  <th className="px-6 py-4 whitespace-nowrap text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-neutral-900">Hoje</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">08:00</td>
                  <td className="px-6 py-4 font-mono text-neutral-400">--:--</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">Regular</span>
                  </td>
                </tr>
                <tr className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-neutral-900">Ontem</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">08:02</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">18:05</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">Regular</span>
                  </td>
                </tr>
                <tr className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-neutral-900">18/06/2024</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">08:15</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">18:00</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">Atraso</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
