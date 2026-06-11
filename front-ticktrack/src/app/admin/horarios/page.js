"use client";

import { useState, useEffect } from 'react';
import { Calendar, Plus, X, CheckCircle, AlertCircle, Clock, Pencil, Trash2 } from 'lucide-react';
import { getWorkSchedules, createWorkSchedule, updateWorkSchedule, deleteWorkSchedule } from '@/lib/api';

export default function HorariosPage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [deletingSchedule, setDeletingSchedule] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    expected_daily_hours: '8',
  });

  const makeDefaultDays = () => [
    { weekday: 'Monday', label: 'Segunda-feira', active: true, start_time: '08:00', end_time: '18:00', break_minutes: 60 },
    { weekday: 'Tuesday', label: 'Terça-feira', active: true, start_time: '08:00', end_time: '18:00', break_minutes: 60 },
    { weekday: 'Wednesday', label: 'Quarta-feira', active: true, start_time: '08:00', end_time: '18:00', break_minutes: 60 },
    { weekday: 'Thursday', label: 'Quinta-feira', active: true, start_time: '08:00', end_time: '18:00', break_minutes: 60 },
    { weekday: 'Friday', label: 'Sexta-feira', active: true, start_time: '08:00', end_time: '18:00', break_minutes: 60 },
    { weekday: 'Saturday', label: 'Sábado', active: false, start_time: '08:00', end_time: '12:00', break_minutes: 0 },
    { weekday: 'Sunday', label: 'Domingo', active: false, start_time: '08:00', end_time: '12:00', break_minutes: 0 },
  ];

  const [daysConfig, setDaysConfig] = useState(makeDefaultDays());

  const weekdayLabels = {
    monday: 'Segunda', tuesday: 'Terça', wednesday: 'Quarta',
    thursday: 'Quinta', friday: 'Sexta', saturday: 'Sábado', sunday: 'Domingo',
  };

  const weekdayToLabel = {
    Monday: 'Segunda-feira', Tuesday: 'Terça-feira', Wednesday: 'Quarta-feira',
    Thursday: 'Quinta-feira', Friday: 'Sexta-feira', Saturday: 'Sábado', Sunday: 'Domingo',
  };

  const loadSchedules = async () => {
    try {
      const data = await getWorkSchedules();
      const list = data.data || data;
      setSchedules(Array.isArray(list) ? list : []);
    } catch {
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleDayChange = (index, field, value) => {
    const newConfig = [...daysConfig];
    newConfig[index][field] = value;
    setDaysConfig(newConfig);
  };

  const resetForm = () => {
    setFormData({ name: '', expected_daily_hours: '8' });
    setDaysConfig(makeDefaultDays());
    setEditingSchedule(null);
  };

  const handleStartEdit = (schedule) => {
    setEditingSchedule(schedule);
    setIsCreating(true);
    setFormData({
      name: schedule.name,
      expected_daily_hours: schedule.expected_daily_hours?.toString() || '8',
    });

    const days = makeDefaultDays().map(d => {
      const existingDay = (schedule.days || []).find(sd => sd.weekday?.toLowerCase() === d.weekday.toLowerCase());
      if (existingDay) {
        return {
          ...d,
          active: true,
          start_time: existingDay.start_time?.slice(0, 5) || d.start_time,
          end_time: existingDay.end_time?.slice(0, 5) || d.end_time,
          break_minutes: existingDay.break_minutes ?? d.break_minutes,
        };
      }
      return { ...d, active: false };
    });
    setDaysConfig(days);
    setError('');
  };

  const handleDelete = async (schedule) => {
    setDeletingSchedule(null);
    setSubmitting(true);
    setError('');
    try {
      await deleteWorkSchedule(schedule.id);
      setSuccess('Escala excluída com sucesso!');
      loadSchedules();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao excluir escala. Ela pode estar em uso.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    const activeDays = daysConfig.filter(d => d.active);
    if (activeDays.length === 0) {
      setError('Selecione pelo menos um dia da semana.');
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        name: formData.name,
        expected_daily_hours: formData.expected_daily_hours,
        days: activeDays.map(d => ({
          weekday: d.weekday,
          start_time: d.start_time,
          end_time: d.end_time,
          break_minutes: parseInt(d.break_minutes),
        })),
      };

      if (editingSchedule) {
        await updateWorkSchedule(editingSchedule.id, payload);
        setSuccess('Escala atualizada com sucesso!');
      } else {
        await createWorkSchedule(payload);
        setSuccess('Escala cadastrada com sucesso!');
      }
      
      setIsCreating(false);
      resetForm();
      loadSchedules();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao salvar escala.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
            <Calendar size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">Horários de Trabalho</h1>
            <p className="text-sm text-neutral-500">{schedules.length} horários cadastrados</p>
          </div>
        </div>
        {!isCreating && (
          <button
            onClick={() => { setIsCreating(true); resetForm(); }}
            className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all"
          >
            <Plus size={18} />
            Nova Escala
          </button>
        )}
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && !isCreating && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Delete confirmation */}
      {deletingSchedule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setDeletingSchedule(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Excluir Escala</h3>
                <p className="text-sm text-neutral-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Tem certeza que deseja excluir a escala <strong>{deletingSchedule.name}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeletingSchedule(null)} className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors">Cancelar</button>
              <button onClick={() => handleDelete(deletingSchedule)} className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-all">Excluir</button>
            </div>
          </div>
        </div>
      )}

      {isCreating && (
        <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 border-b border-neutral-100 pb-4">
            <h2 className="text-lg font-bold text-neutral-900">
              {editingSchedule ? 'Editar Escala' : 'Cadastrar Nova Escala'}
            </h2>
            <button onClick={() => { setIsCreating(false); resetForm(); }} className="p-2 text-neutral-400 hover:bg-neutral-100 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Nome da Escala</label>
                <input required type="text" placeholder="Ex: Comercial, Noturno, etc." value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Horas Diárias Esperadas</label>
                <input required type="number" step="0.5" value={formData.expected_daily_hours} onChange={(e) => setFormData({...formData, expected_daily_hours: e.target.value})} className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white" />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500 mb-4">Configuração dos Dias</h3>
              <div className="space-y-3">
                {daysConfig.map((day, index) => (
                  <div key={day.weekday} className={`p-4 rounded-lg border transition-all ${day.active ? 'border-neutral-200 bg-white shadow-sm' : 'border-transparent bg-neutral-50/50 opacity-60'}`}>
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="w-40 flex items-center gap-3">
                        <input type="checkbox" checked={day.active} onChange={(e) => handleDayChange(index, 'active', e.target.checked)} className="w-4 h-4 text-neutral-900 rounded border-neutral-300 focus:ring-neutral-900" />
                        <span className="font-medium text-sm text-neutral-700">{day.label}</span>
                      </div>
                      {day.active && (
                        <div className="flex-1 grid grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs text-neutral-500 mb-1">Entrada</label>
                            <input type="time" required={day.active} value={day.start_time} onChange={(e) => handleDayChange(index, 'start_time', e.target.value)} className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-md text-sm focus:outline-none focus:border-neutral-400" />
                          </div>
                          <div>
                            <label className="block text-xs text-neutral-500 mb-1">Saída</label>
                            <input type="time" required={day.active} value={day.end_time} onChange={(e) => handleDayChange(index, 'end_time', e.target.value)} className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-md text-sm focus:outline-none focus:border-neutral-400" />
                          </div>
                          <div>
                            <label className="block text-xs text-neutral-500 mb-1">Intervalo (min)</label>
                            <input type="number" required={day.active} value={day.break_minutes} onChange={(e) => handleDayChange(index, 'break_minutes', e.target.value)} className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-md text-sm focus:outline-none focus:border-neutral-400" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-neutral-100">
              <button type="button" onClick={() => { setIsCreating(false); resetForm(); }} className="px-6 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg mr-3 transition-colors">Cancelar</button>
              <button type="submit" disabled={submitting} className="bg-neutral-900 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all disabled:opacity-50">{submitting ? 'Salvando...' : (editingSchedule ? 'Atualizar Escala' : 'Salvar Escala')}</button>
            </div>
          </form>
        </div>
      )}

      {schedules.length === 0 && !isCreating ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-neutral-400">Nenhuma escala cadastrada</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {schedules.map((schedule) => (
            <div key={schedule.id} className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6 border-b border-border bg-neutral-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 shadow-sm">
                      <Clock size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-900">{schedule.name}</h3>
                      <p className="text-xs font-semibold text-neutral-500 mt-0.5">{schedule.expected_daily_hours}h por dia</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleStartEdit(schedule)} className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200 rounded-lg transition-all" title="Editar">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => setDeletingSchedule(schedule)} className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Excluir">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-4">
                {schedule.days && schedule.days.length > 0 ? (
                  <div className="space-y-2">
                    {schedule.days.map((day) => (
                      <div key={day.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-neutral-50 transition-colors">
                        <span className="text-sm font-bold text-neutral-700">
                          {weekdayLabels[day.weekday?.toLowerCase()] || day.weekday}
                        </span>
                        <div className="flex items-center gap-4 text-sm text-neutral-600 font-medium">
                          <span>{day.start_time?.slice(0, 5)} — {day.end_time?.slice(0, 5)}</span>
                          <span className="text-[10px] uppercase tracking-wider font-bold bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded">{day.break_minutes}m pausa</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-neutral-400 text-center py-4">Sem dias configurados</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
