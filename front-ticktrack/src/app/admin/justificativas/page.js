"use client";

import { useState, useEffect } from 'react';
import { FileText, Calendar, Clock, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { getEmployees, getTimeEntries, createTimeEntry } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';

export default function JustificativasAdminPage() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [entries, setEntries] = useState([]);
  const [justificativa, setJustificativa] = useState('');
  const [justifyDate, setJustifyDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadEmployees() {
      try {
        const data = await getEmployees();
        const list = data.data || data;
        setEmployees(Array.isArray(list) ? list : []);
      } catch {
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    }
    loadEmployees();
  }, []);

  useEffect(() => {
    async function loadEntries() {
      if (!selectedEmployee) {
        setEntries([]);
        return;
      }
      try {
        const data = await getTimeEntries({ employee_id: selectedEmployee });
        const list = data.data || data;
        setEntries(Array.isArray(list) ? list : []);
      } catch {
        setEntries([]);
      }
    }
    loadEntries();
  }, [selectedEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) {
      setError('Selecione um colaborador.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const dateObj = new Date(justifyDate + 'T12:00:00'); // Centralizado no dia
      await createTimeEntry({
        employee_id: parseInt(selectedEmployee),
        type: 'justify',
        recorded_at: dateObj.toISOString(),
        source: 'web-admin',
      });
      setSuccess('Justificativa registrada com sucesso!');
      setJustificativa('');
      
      // Atualizar o histórico
      const data = await getTimeEntries({ employee_id: selectedEmployee });
      const list = data.data || data;
      setEntries(Array.isArray(list) ? list : []);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao registrar justificativa.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('pt-BR');
  const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const selectedEmp = employees.find(e => e.id === parseInt(selectedEmployee));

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
        <div className="w-10 h-10 bg-neutral-950 rounded-xl flex items-center justify-center shadow-sm">
          <FileText size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Justificativas</h1>
          <p className="text-sm text-neutral-500 font-medium">Gerencie e registre justificativas de ponto dos colaboradores</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-8 h-fit">
          <h2 className="text-lg font-bold text-neutral-900 mb-6 border-b border-neutral-100 pb-4">Registrar Nova Justificativa</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm mb-6 flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 px-4 py-3.5 rounded-xl text-sm mb-6 flex items-center gap-2">
              <CheckCircle size={18} className="shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="admin-justify-employee" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Colaborador</label>
              <select 
                id="admin-justify-employee" 
                value={selectedEmployee} 
                onChange={(e) => setSelectedEmployee(e.target.value)} 
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer font-medium text-neutral-800"
                required
              >
                <option value="">Selecione um colaborador</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.user?.name || `Colaborador #${emp.id}`} — {emp.position || 'Sem cargo'}
                  </option>
                ))}
              </select>
            </div>

            {selectedEmp && (
              <div className="grid grid-cols-2 gap-4 bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Admissão</p>
                  <p className="text-xs font-semibold text-neutral-700">
                    {selectedEmp.hired_at ? new Date(selectedEmp.hired_at).toLocaleDateString('pt-BR') : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Escala / Horário</p>
                  <p className="text-xs font-semibold text-neutral-700">
                    {selectedEmp.work_schedule?.name || '—'}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="admin-justify-date" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Data da Ocorrência</label>
              <input
                id="admin-justify-date"
                type="date"
                value={justifyDate}
                onChange={(e) => setJustifyDate(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium text-neutral-800"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-justify-text" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Motivo / Descrição</label>
              <textarea 
                id="admin-justify-text" 
                value={justificativa} 
                onChange={(e) => setJustificativa(e.target.value)} 
                rows={4} 
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none font-medium text-neutral-800" 
                placeholder="Descreva detalhadamente o motivo da justificativa ou falta..." 
                required 
              />
            </div>

            <button 
              id="admin-justify-submit" 
              type="submit" 
              disabled={submitting || !selectedEmployee} 
              className="w-full bg-neutral-950 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-neutral-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer mt-2"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Registrando...
                </span>
              ) : 'Registrar Justificativa'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm flex flex-col h-[580px]">
          <div className="p-6 border-b border-neutral-100">
            <h2 className="text-lg font-bold text-neutral-900">Histórico de Ponto do Funcionário</h2>
            {selectedEmp ? (
              <p className="text-xs font-semibold text-emerald-600 mt-1 uppercase tracking-wider">{selectedEmp.user?.name}</p>
            ) : (
              <p className="text-xs text-neutral-400 mt-1">Selecione um funcionário para ver seus registros</p>
            )}
          </div>

          {!selectedEmployee ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <Calendar size={44} className="text-neutral-300 mb-3" />
              <p className="text-neutral-500 font-semibold text-sm">Nenhum Colaborador Selecionado</p>
              <p className="text-neutral-400 text-xs mt-1">Selecione no formulário ao lado para carregar o histórico</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <Clock size={44} className="text-neutral-300 mb-3" />
              <p className="text-neutral-500 font-semibold text-sm">Sem Registros de Ponto</p>
              <p className="text-neutral-400 text-xs mt-1">Este funcionário ainda não possui registros no sistema</p>
            </div>
          ) : (
            <div className="flex-1 divide-y divide-neutral-100 overflow-y-auto pr-1">
              {entries
                .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))
                .map((entry) => (
                  <div key={entry.id} className="p-5 hover:bg-neutral-50/80 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-neutral-800">{formatDate(entry.recorded_at)}</span>
                          <span className="text-[10px] bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide">
                            {entry.source}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-neutral-500">
                          <span className="flex items-center gap-1 font-mono">
                            <Clock size={12} />
                            {formatTime(entry.recorded_at)}
                          </span>
                          {(entry.latitude || entry.longitude) && (
                            <span className="flex items-center gap-1">
                              <MapPin size={12} />
                              Geo
                            </span>
                          )}
                        </div>
                      </div>
                      <StatusBadge type={entry.type} />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
