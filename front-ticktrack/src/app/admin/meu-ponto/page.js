"use client";

import { useState, useEffect } from 'react';
import { Clock, CheckCircle, Fingerprint } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getEmployees, getTimeEntries, createTimeEntry } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';

export default function MeuPontoPage() {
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

  const displayName = user?.name || 'Administrador';

  const formatTimeStr = (date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="max-w-3xl mx-auto space-y-8">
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
                <p className="text-sm text-neutral-500">{formatTimeStr(currentTime)} — {currentTime.toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Tem certeza que deseja registrar sua <strong>{isWorking ? 'saída' : 'entrada'}</strong> agora?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirm(false)} className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors">Cancelar</button>
              <button onClick={handleBaterPonto} className={`text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${isWorking ? 'bg-red-600 hover:bg-red-700' : 'bg-neutral-900 hover:bg-neutral-800'}`}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
          <Fingerprint size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Meu Ponto</h1>
          <p className="text-sm text-neutral-500">Registre sua entrada e saída, {displayName}</p>
        </div>
      </div>

      {/* Clock display */}
      <div className="bg-neutral-900 text-white rounded-2xl p-8 text-center relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <p className="text-neutral-400 text-sm font-medium mb-2">{currentTime.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</p>
        <h2 className="text-6xl font-bold tracking-tight font-mono">{currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</h2>
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="relative flex h-3 w-3">
            {isWorking && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isWorking ? 'bg-success' : 'bg-neutral-500'}`}></span>
          </span>
          <span className="text-sm font-medium">{isWorking ? 'Em horário de trabalho' : 'Fora do horário'}</span>
        </div>
      </div>

      {showSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle size={18} />
          {successMessage}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {!employee ? (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3.5 rounded-xl text-sm">
          Você não tem um perfil de colaborador vinculado. Peça para outro admin criar seu perfil na página de Colaboradores.
        </div>
      ) : (
        <button
          onClick={confirmBaterPonto}
          disabled={isRegistering}
          className={`w-full rounded-2xl border-2 p-6 transition-all duration-300 hover:shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            isWorking 
              ? 'bg-red-50 border-red-200 hover:border-red-400' 
              : 'bg-white border-neutral-200 hover:border-neutral-400'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex shrink-0 items-center justify-center transition-transform duration-300 hover:scale-105 ${
              isWorking ? 'bg-red-500' : 'bg-neutral-900'
            }`}>
              <Clock size={28} className="text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-bold text-neutral-900 text-lg">
                {isRegistering ? 'Registrando...' : (isWorking ? 'Registrar Saída' : 'Registrar Entrada')}
              </h3>
              <p className="text-sm text-neutral-500 mt-0.5">
                {isWorking ? 'Clique para registrar sua saída' : 'Clique para registrar sua entrada'}
              </p>
            </div>
            {isRegistering && (
              <div className="w-6 h-6 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
            )}
          </div>
        </button>
      )}

      {/* Recent entries */}
      <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="p-5 border-b border-border">
          <h2 className="font-bold text-neutral-900">Meus Registros Recentes</h2>
        </div>
        {recentEntries.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-neutral-400 text-sm">Nenhum registro de ponto encontrado</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentEntries.map(entry => (
              <div key={entry.id} className="px-5 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors">
                <div className="flex items-center gap-3">
                  <StatusBadge type={entry.type} />
                  <span className="text-sm text-neutral-600">
                    {new Date(entry.recorded_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <span className="text-sm font-mono text-neutral-700">
                  {new Date(entry.recorded_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
