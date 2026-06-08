"use client";

import { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2 } from 'lucide-react';
import { getWorkSchedules } from '@/lib/api';

export default function HorariosPage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSchedules() {
      try {
        const data = await getWorkSchedules();
        const list = data.data || data;
        setSchedules(Array.isArray(list) ? list : []);
      } catch {
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    }
    loadSchedules();
  }, []);

  const weekdayLabels = {
    monday: 'Segunda',
    tuesday: 'Terça',
    wednesday: 'Quarta',
    thursday: 'Quinta',
    friday: 'Sexta',
    saturday: 'Sábado',
    sunday: 'Domingo',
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
      </div>

      {schedules.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <p className="text-neutral-400">Nenhum horário cadastrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {schedules.map((schedule) => (
            <div key={schedule.id} className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6 border-b border-border bg-neutral-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-neutral-900">{schedule.name}</h3>
                    <p className="text-sm text-neutral-500 mt-1">{schedule.expected_daily_hours}h por dia</p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                {schedule.days && schedule.days.length > 0 ? (
                  <div className="space-y-2">
                    {schedule.days.map((day) => (
                      <div key={day.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-neutral-50 transition-colors">
                        <span className="text-sm font-medium text-neutral-700">
                          {weekdayLabels[day.weekday?.toLowerCase()] || day.weekday}
                        </span>
                        <div className="flex items-center gap-4 text-sm text-neutral-500">
                          <span>{day.start_time} — {day.end_time}</span>
                          <span className="text-xs bg-neutral-100 px-2 py-0.5 rounded">{day.break_minutes}min intervalo</span>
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
