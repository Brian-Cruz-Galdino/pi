"use client";

import { LogIn, FileText, Users, Clock } from 'lucide-react';
import ActionCard from '@/components/ActionCard';
import { useAuth } from '@/lib/auth';

export default function AdminHome() {
  const { user } = useAuth();
  const displayName = user?.name || 'Administrador';

  const formatTime = (date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  };

  const today = new Date();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Bem vindo, {displayName}!</h1>
        <p className="text-neutral-500 capitalize mt-1">{formatDate(today)}</p>
      </div>

      <div className="bg-neutral-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl shadow-black/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="relative z-10">
          <p className="text-neutral-400 text-sm font-medium mb-1">Visão Geral de Hoje</p>
          <div className="flex items-baseline gap-3">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">12</h2>
            <span className="text-neutral-400 text-sm font-medium">Colaboradores ativos hoje</span>
          </div>
        </div>
        
        <div className="relative z-10 sm:text-right border-t border-white/10 sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
          <p className="text-neutral-400 text-sm font-medium mb-2">Justificativas Pendentes</p>
          <div className="flex items-center sm:justify-end gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-400"></span>
            </span>
            <span className="font-semibold text-sm text-amber-400">3 pendentes</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Ações rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ActionCard
            title="Colaboradores"
            description="Gerenciar equipe"
            href="/admin/colaboradores"
            icon={Users}
            variant="entry"
          />
          <ActionCard
            title="Justificativas"
            description="Analisar pedidos"
            href="/admin/justificativas"
            icon={FileText}
            variant="justify"
          />
          <ActionCard
            title="Histórico"
            description="Ver pontos diários"
            href="/admin/colaboradores"
            icon={Clock}
            variant="default"
          />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Atividade Recente</h3>
        <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50/50 text-neutral-500 font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">Colaborador</th>
                  <th className="px-6 py-4 whitespace-nowrap">Ação</th>
                  <th className="px-6 py-4 whitespace-nowrap">Horário</th>
                  <th className="px-6 py-4 whitespace-nowrap text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-neutral-900">João Silva</td>
                  <td className="px-6 py-4 text-neutral-600">Registro de Entrada</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">08:00</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">Aprovado</span>
                  </td>
                </tr>
                <tr className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-neutral-900">Maria Oliveira</td>
                  <td className="px-6 py-4 text-neutral-600">Justificativa Enviada</td>
                  <td className="px-6 py-4 font-mono text-neutral-700">09:15</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">Pendente</span>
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
