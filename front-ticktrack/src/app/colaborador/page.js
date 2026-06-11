"use client";

import { useState, useEffect } from 'react';
import { Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getEmployees, getTimeEntries, createTimeEntry } from '@/lib/api';

export default function ColaboradorHome() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [entries, setEntries] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isRegistering, setIsRegistering] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const data = await getEmployees();
      const employees = data.data || data;
      const found = employees.find(emp => emp.user?.id === user?.id || emp.user_id === user?.id);
      if (found) {
        setEmployee(found);
        const entriesData = await getTimeEntries({ employee_id: found.id });
        const entriesList = entriesData.data || entriesData;
        setEntries(Array.isArray(entriesList) ? entriesList : []);
      }
    } catch {
      setEmployee(null);
      setEntries([]);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const formatTime = (date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (date) => date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  const displayName = employee?.social_name || employee?.name || user?.name || 'Colaborador';

  const todayStr = currentTime.toLocaleDateString('pt-BR');
  const todayEntries = entries.filter(e => new Date(e.recorded_at).toLocaleDateString('pt-BR') === todayStr);
  const latestTodayEntry = todayEntries.length > 0
    ? todayEntries.reduce((latest, e) => new Date(e.recorded_at) > new Date(latest.recorded_at) ? e : latest)
    : null;
  const isWorking = latestTodayEntry && (latestTodayEntry.type === 'entry' || latestTodayEntry.type === 'entrada');

  const confirmBaterPonto = () => setShowConfirm(true);

  const handleBaterPonto = async () => {
    setShowConfirm(false);
    if (!employee) return;
    setIsRegistering(true);
    setError('');
    try {
      const now = new Date();
      const type = isWorking ? 'exit' : 'entry';
      await createTimeEntry({
        employee_id: employee.id,
        type,
        recorded_at: now.toISOString(),
        source: 'web',
      });
      setSuccessMessage(type === 'entry' ? 'Entrada registrada com sucesso!' : 'Saída registrada com sucesso!');
      setShowSuccess(true);
      await loadData();
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao registrar ponto.');
    } finally {
      setIsRegistering(false);
    }
  };

  const recentEntries = entries
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))
    .slice(0, 10);

  const typeLabels = {
    entry: 'Entrada', entrada: 'Entrada',
    exit: 'Saída', saida: 'Saída',
    justify: 'Justificativa',
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowConfirm(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isWorking ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <Clock size={24} className={isWorking ? 'text-red-500' : 'text-emerald-600'} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">
                  {isWorking ? 'Registrar Saída' : 'Registrar Entrada'}
                </h3>
                <p className="text-sm text-neutral-500">{formatTime(currentTime)} — {currentTime.toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Tem certeza que deseja registrar sua <strong>{isWorking ? 'saída' : 'entrada'}</strong> agora?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirm(false)} className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors">
                Cancelar
              </button>
              <button onClick={handleBaterPonto} className={`text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${isWorking ? 'bg-red-600 hover:bg-red-700' : 'bg-neutral-900 hover:bg-neutral-800'}`}>
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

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
              {isWorking && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-3 w-3 ${isWorking ? 'bg-success' : 'bg-neutral-500'}`}></span>
            </span>
            <span className="font-semibold text-sm">{isWorking ? 'Em horário de trabalho' : 'Fora do horário'}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Ações rápidas</h3>

        {showSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm mb-4 flex items-center gap-2">
            <CheckCircle size={18} />
            {successMessage}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4">{error}</div>
        )}

        <button
          onClick={confirmBaterPonto}
          disabled={isRegistering || !employee}
          className={`w-full max-w-md bg-white rounded-2xl border-2 p-6 transition-all duration-300 hover:shadow-lg group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            isWorking ? 'border-red-200 hover:border-red-400' : 'border-neutral-200 hover:border-neutral-400'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 ${isWorking ? 'bg-red-500' : 'bg-neutral-900'}`}>
              <Clock size={28} className="text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-bold text-neutral-900 text-lg leading-tight">
                {isRegistering ? 'Registrando...' : 'Bater Ponto'}
              </h3>
              <p className="text-sm text-neutral-500 mt-0.5 leading-tight">
                {isWorking ? 'Registrar saída' : 'Registrar entrada ou saída'}
              </p>
            </div>
            {isRegistering && <div className="w-6 h-6 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />}
          </div>
        </button>
      </div>

      <div>
        <h3 className="text-lg font-bold text-neutral-900 mb-4">Últimos registros</h3>
        <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50/50 text-neutral-500 font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">Data</th>
                  <th className="px-6 py-4 whitespace-nowrap">Horário</th>
                  <th className="px-6 py-4 whitespace-nowrap">Tipo</th>
                  <th className="px-6 py-4 whitespace-nowrap text-right">Origem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentEntries.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-8 text-center text-neutral-400">Nenhum registro de ponto encontrado</td></tr>
                ) : recentEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-neutral-900">
                      {new Date(entry.recorded_at).toLocaleDateString('pt-BR') === todayStr ? 'Hoje' : new Date(entry.recorded_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 font-mono text-neutral-700">{new Date(entry.recorded_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                        (entry.type === 'entry' || entry.type === 'entrada') ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20'
                          : (entry.type === 'justify') ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                            : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20'
                      }`}>{typeLabels[entry.type] || entry.type}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-[10px] uppercase tracking-wider font-bold bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded">{entry.source || 'web'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
