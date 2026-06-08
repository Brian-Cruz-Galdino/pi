"use client";

import { useState, useEffect } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/lib/auth';
import { getEmployees, getTimeEntries } from '@/lib/api';

export default function HistoricoPage() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const empData = await getEmployees();
        const employees = empData.data || empData;
        const found = employees.find(emp => emp.user?.id === user?.id || emp.user_id === user?.id);
        if (found) {
          setEmployee(found);
          const entriesData = await getTimeEntries({ employee_id: found.id });
          const entriesList = entriesData.data || entriesData;
          setEntries(Array.isArray(entriesList) ? entriesList : []);
        }
      } catch {
        setEntries([]);
      } finally {
        setLoading(false);
      }
    }
    if (user) loadData();
  }, [user]);

  const uniqueDays = new Set(
    entries.map(e => new Date(e.recorded_at).toLocaleDateString('pt-BR'))
  ).size;

  const totalHours = Math.round(uniqueDays * (employee?.work_schedule?.expected_daily_hours || 8));

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const groupedEntries = entries.reduce((acc, entry) => {
    const dateKey = formatDate(entry.recorded_at);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(entry);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 16V8L8 12L12 4L16 12L20 8V16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Histórico de Pontos</h1>
          <p className="text-sm text-neutral-500">Visualize seus registros de ponto</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <StatCard value={uniqueDays} label="Dias trabalhados" icon={CalendarDays} />
        <StatCard value={`${totalHours}h`} label="Horas trabalhadas" icon={Clock} />
      </div>

      <div className="bg-card rounded-xl border border-border">
        <div className="p-6 border-b border-border">
          <h2 className="font-semibold text-neutral-900">Registros Recentes</h2>
        </div>

        {Object.keys(groupedEntries).length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-neutral-400">Nenhum registro encontrado</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {Object.entries(groupedEntries)
              .sort(([a], [b]) => {
                const dateA = a.split('/').reverse().join('-');
                const dateB = b.split('/').reverse().join('-');
                return dateB.localeCompare(dateA);
              })
              .map(([date, dayEntries]) => (
                <div key={date} className="p-6 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-neutral-900 text-sm">{date}</p>
                      <div className="flex items-center gap-4 mt-2">
                        {dayEntries.map((entry) => (
                          <div key={entry.id} className="flex items-center gap-2">
                            <StatusBadge type={entry.type} />
                            <span className="text-xs text-neutral-500">{formatTime(entry.recorded_at)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
