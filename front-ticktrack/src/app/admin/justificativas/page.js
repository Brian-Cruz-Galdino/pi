"use client";

import { useState, useEffect } from 'react';
import { FileText, Clock, MapPin, CheckCircle, AlertCircle, Pencil, Trash2, Plus, X, Calendar } from 'lucide-react';
import { getEmployees, getTimeEntries, createTimeEntry, updateTimeEntry, deleteTimeEntry } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';

export default function GestãoDePontosPage() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // New entry form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newEntry, setNewEntry] = useState({ type: 'entry', date: '', time: '', justification: '' });
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingEntry, setEditingEntry] = useState(null);
  const [editForm, setEditForm] = useState({ type: '', date: '', time: '', justification: '' });

  // Delete confirmation
  const [deletingEntry, setDeletingEntry] = useState(null);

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

  const loadEntries = async (empId) => {
    if (!empId) { setEntries([]); return; }
    try {
      const data = await getTimeEntries({ employee_id: empId });
      const list = data.data || data;
      setEntries(Array.isArray(list) ? list : []);
    } catch {
      setEntries([]);
    }
  };

  useEffect(() => {
    loadEntries(selectedEmployee);
  }, [selectedEmployee]);

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const dateTime = new Date(`${newEntry.date}T${newEntry.time}:00`);
      await createTimeEntry({
        employee_id: parseInt(selectedEmployee),
        type: newEntry.type,
        recorded_at: dateTime.toISOString(),
        source: 'web-admin',
        justification: newEntry.justification || null,
      });
      setSuccess('Registro criado com sucesso!');
      setShowNewForm(false);
      setNewEntry({ type: 'entry', date: '', time: '', justification: '' });
      loadEntries(selectedEmployee);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao criar registro.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (entry) => {
    const dt = new Date(entry.recorded_at);
    setEditingEntry(entry.id);
    setEditForm({
      type: entry.type,
      date: dt.toISOString().split('T')[0],
      time: dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false }),
      justification: entry.justification || '',
    });
  };

  const handleSaveEdit = async (entryId) => {
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const dateTime = new Date(`${editForm.date}T${editForm.time}:00`);
      await updateTimeEntry(entryId, {
        type: editForm.type,
        recorded_at: dateTime.toISOString(),
        justification: editForm.justification || null,
      });
      setSuccess('Registro atualizado com sucesso!');
      setEditingEntry(null);
      loadEntries(selectedEmployee);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao atualizar registro.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (entry) => {
    setDeletingEntry(null);
    setSubmitting(true);
    setError('');
    try {
      await deleteTimeEntry(entry.id);
      setSuccess('Registro excluído com sucesso!');
      loadEntries(selectedEmployee);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao excluir registro.');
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
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Gestão de Pontos</h1>
          <p className="text-sm text-neutral-500 font-medium">Edite, exclua e adicione registros de ponto dos colaboradores</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm mb-6 flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm mb-6 flex items-center gap-2">
          <CheckCircle size={18} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Delete confirmation */}
      {deletingEntry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setDeletingEntry(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Excluir Registro</h3>
                <p className="text-sm text-neutral-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Tem certeza que deseja excluir o registro de <strong>{formatDate(deletingEntry.recorded_at)}</strong> às <strong>{formatTime(deletingEntry.recorded_at)}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeletingEntry(null)} className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors">Cancelar</button>
              <button onClick={() => handleDeleteEntry(deletingEntry)} className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-all">Excluir</button>
            </div>
          </div>
        </div>
      )}

      {/* Employee selector */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 mb-6">
        <label htmlFor="gestao-employee" className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Selecionar Colaborador</label>
        <select 
          id="gestao-employee" 
          value={selectedEmployee} 
          onChange={(e) => { setSelectedEmployee(e.target.value); setEditingEntry(null); }}
          className="w-full max-w-md px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all cursor-pointer font-medium text-neutral-800"
        >
          <option value="">Selecione um colaborador</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>
              {emp.user?.name || `Colaborador #${emp.id}`} — {emp.position || 'Sem cargo'}
            </option>
          ))}
        </select>

        {selectedEmp && (
          <div className="grid grid-cols-3 gap-4 bg-neutral-50 p-4 rounded-xl border border-neutral-100 mt-4 max-w-md">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Cargo</p>
              <p className="text-xs font-semibold text-neutral-700">{selectedEmp.position || '—'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Admissão</p>
              <p className="text-xs font-semibold text-neutral-700">{selectedEmp.hired_at ? new Date(selectedEmp.hired_at).toLocaleDateString('pt-BR') : '—'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Escala</p>
              <p className="text-xs font-semibold text-neutral-700">{selectedEmp.work_schedule?.name || '—'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Entries section */}
      {selectedEmployee && (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm">
          <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-neutral-900">Registros de Ponto</h2>
              <p className="text-xs text-neutral-500 mt-1">{entries.length} registros encontrados</p>
            </div>
            <button
              onClick={() => { setShowNewForm(!showNewForm); setNewEntry({ type: 'entry', date: new Date().toISOString().split('T')[0], time: '08:00', justification: '' }); }}
              className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all"
            >
              <Plus size={16} />
              Novo Registro
            </button>
          </div>

          {/* New entry form */}
          {showNewForm && (
            <div className="p-6 bg-neutral-50 border-b border-neutral-100">
              <form onSubmit={handleCreateEntry} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1">Tipo</label>
                    <select value={newEntry.type} onChange={(e) => setNewEntry({...newEntry, type: e.target.value})} className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900">
                      <option value="entry">Entrada</option>
                      <option value="exit">Saída</option>
                      <option value="justify">Justificativa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1">Data</label>
                    <input type="date" required value={newEntry.date} onChange={(e) => setNewEntry({...newEntry, date: e.target.value})} className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1">Horário</label>
                    <input type="time" required value={newEntry.time} onChange={(e) => setNewEntry({...newEntry, time: e.target.value})} className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1">Justificativa</label>
                    <input type="text" value={newEntry.justification} onChange={(e) => setNewEntry({...newEntry, justification: e.target.value})} placeholder="Opcional..." className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={() => setShowNewForm(false)} className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-200 rounded-lg transition-colors">Cancelar</button>
                  <button type="submit" disabled={submitting} className="bg-neutral-900 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all disabled:opacity-50">{submitting ? 'Salvando...' : 'Adicionar'}</button>
                </div>
              </form>
            </div>
          )}

          {/* Entries table */}
          {entries.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar size={44} className="text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 font-semibold text-sm">Sem Registros de Ponto</p>
              <p className="text-neutral-400 text-xs mt-1">Este colaborador ainda não possui registros</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Data</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Horário</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Tipo</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Origem</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Justificativa</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {entries
                    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))
                    .map((entry) => (
                      <tr key={entry.id} className="hover:bg-neutral-50 transition-colors">
                        {editingEntry === entry.id ? (
                          <>
                            <td className="px-6 py-3">
                              <input type="date" value={editForm.date} onChange={(e) => setEditForm({...editForm, date: e.target.value})} className="px-2 py-1 bg-white border border-neutral-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 w-36" />
                            </td>
                            <td className="px-6 py-3">
                              <input type="time" value={editForm.time} onChange={(e) => setEditForm({...editForm, time: e.target.value})} className="px-2 py-1 bg-white border border-neutral-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 w-24" />
                            </td>
                            <td className="px-6 py-3">
                              <select value={editForm.type} onChange={(e) => setEditForm({...editForm, type: e.target.value})} className="px-2 py-1 bg-white border border-neutral-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900">
                                <option value="entry">Entrada</option>
                                <option value="exit">Saída</option>
                                <option value="justify">Justificativa</option>
                              </select>
                            </td>
                            <td className="px-6 py-3 text-xs text-neutral-400">{entry.source}</td>
                            <td className="px-6 py-3">
                              <input type="text" value={editForm.justification} onChange={(e) => setEditForm({...editForm, justification: e.target.value})} placeholder="—" className="px-2 py-1 bg-white border border-neutral-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 w-full" />
                            </td>
                            <td className="px-6 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleSaveEdit(entry.id)} disabled={submitting} className="px-3 py-1 bg-neutral-900 text-white rounded text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50">{submitting ? '...' : 'Salvar'}</button>
                                <button onClick={() => setEditingEntry(null)} className="px-3 py-1 text-neutral-500 hover:bg-neutral-100 rounded text-xs font-semibold">Cancelar</button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-3 text-sm font-medium text-neutral-900">{formatDate(entry.recorded_at)}</td>
                            <td className="px-6 py-3 text-sm font-mono text-neutral-700">{formatTime(entry.recorded_at)}</td>
                            <td className="px-6 py-3"><StatusBadge type={entry.type} /></td>
                            <td className="px-6 py-3">
                              <span className="text-[10px] bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide">{entry.source}</span>
                            </td>
                            <td className="px-6 py-3 text-sm text-neutral-500 max-w-[200px] truncate">{entry.justification || '—'}</td>
                            <td className="px-6 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleStartEdit(entry)} className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-all" title="Editar">
                                  <Pencil size={14} />
                                </button>
                                <button onClick={() => setDeletingEntry(entry)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Excluir">
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!selectedEmployee && (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <Calendar size={44} className="text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 font-semibold text-sm">Nenhum Colaborador Selecionado</p>
          <p className="text-neutral-400 text-xs mt-1">Selecione um colaborador acima para gerenciar seus registros de ponto</p>
        </div>
      )}
    </div>
  );
}
