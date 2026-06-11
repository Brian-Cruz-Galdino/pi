"use client";

import { useState, useEffect } from 'react';
import { FileText, Users, Clock, UserX } from 'lucide-react';
import ActionCard from '@/components/ActionCard';
import { useAuth } from '@/lib/auth';
import { getEmployees, getTimeEntries } from '@/lib/api';

export default function AdminHome() {
  const { user } = useAuth();
  const displayName = user?.name || 'Administrador';

  const [employees, setEmployees] = useState([]);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [empData, entData] = await Promise.all([getEmployees(), getTimeEntries()]);
        const emps = Array.isArray(empData.data || empData) ? (empData.data || empData) : [];
        const ents = Array.isArray(entData.data || entData) ? (entData.data || entData) : [];
        setEmployees(emps);
        setEntries(ents);
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);

  // Build employee lookup map: employee_id -> name
  const employeeMap = {};
  employees.forEach(emp => {
    employeeMap[emp.id] = emp.user?.name || emp.name || `Colaborador #${emp.id}`;
  });

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  };

  const today = new Date();
  const todayStr = today.toLocaleDateString('pt-BR');
  const todayEntries = entries.filter(e => new Date(e.recorded_at).toLocaleDateString('pt-BR') === todayStr);
  const presentEmployeeIds = new Set(todayEntries.map(e => e.employee_id));
  const activeEmployeesToday = presentEmployeeIds.size;
  
  // Absent employees
  const absentEmployees = employees.filter(emp => emp.is_active && !presentEmployeeIds.has(emp.id));
  
  const recentEntries = entries.slice(0, 8);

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
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">{activeEmployeesToday}</h2>
            <span className="text-neutral-400 text-sm font-medium">Colaboradores ativos hoje</span>
          </div>
        </div>
        
        <div className="relative z-10 sm:text-right border-t border-white/10 sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
          <p className="text-neutral-400 text-sm font-medium mb-2">Total de Colaboradores</p>
          <div className="flex items-center sm:justify-end gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
            </span>
            <span className="font-semibold text-sm text-white">{employees.length} cadastrados</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Ações rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ActionCard
            title="Colaboradores"
            description="Gerenciar equipe"
            href="/admin/colaboradores"
            icon={Users}
            variant="entry"
          />
          <ActionCard
            title="Gestão de Pontos"
            description="Editar registros"
            href="/admin/justificativas"
            icon={FileText}
            variant="justify"
          />
          <ActionCard
            title="Histórico Geral"
            description="Ver pontos diários"
            href="/admin/relatorios"
            icon={Clock}
            variant="default"
          />
        </div>
      </div>

      {/* Absent employees section */}
      {absentEmployees.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
            <UserX size={20} className="text-red-500" />
            Ausentes Hoje
          </h3>
          <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {absentEmployees.map(emp => (
                <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg bg-red-50/50 border border-red-100">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                    <span className="text-xs font-semibold text-red-600">
                      {(emp.user?.name || emp.name || '?')[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{emp.user?.name || emp.name || '—'}</p>
                    <p className="text-xs text-neutral-500">{emp.position || '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
                {recentEntries.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-neutral-400">Nenhum registro encontrado</td>
                  </tr>
                ) : recentEntries.map(entry => {
                  const actionName = (entry.type === 'entry' || entry.type === 'entrada') ? 'Registro de Entrada' : (entry.type === 'justify' ? 'Justificativa' : 'Registro de Saída');
                  const empName = entry.employee?.user?.name || entry.employee?.name || employeeMap[entry.employee_id] || '—';
                  return (
                    <tr key={entry.id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-neutral-900">{empName}</td>
                      <td className="px-6 py-4 text-neutral-600">{actionName}</td>
                      <td className="px-6 py-4 font-mono text-neutral-700">{formatTime(entry.recorded_at)}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">Regular</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
