"use client";

import { useState, useEffect, useRef } from 'react';
import { BarChart3, TrendingUp, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { getEmployees, getTimeEntries } from '@/lib/api';

export default function RelatoriosPage() {
  const [employees, setEmployees] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(7);
  const canvasRef = useRef(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [empData, entData] = await Promise.all([getEmployees(), getTimeEntries()]);
        setEmployees(Array.isArray(empData.data || empData) ? (empData.data || empData) : []);
        setEntries(Array.isArray(entData.data || entData) ? (entData.data || entData) : []);
      } catch {
        setEmployees([]);
        setEntries([]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Get active employees
  const activeEmployees = employees.filter(e => e.is_active);

  // Calculate real absences: for each past working day, which active employees had NO entries
  const getAbsenceData = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const absences = [];
    
    for (let i = 1; i <= period; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip weekends (Saturday=6, Sunday=0)
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;
      
      const dateStr = date.toLocaleDateString('pt-BR');
      
      // Find which employees had at least one entry on this day
      const employeesWithEntries = new Set(
        entries
          .filter(e => new Date(e.recorded_at).toLocaleDateString('pt-BR') === dateStr)
          .map(e => e.employee_id)
      );
      
      // Employees who are active but had no entries = absent
      const absentOnDay = activeEmployees.filter(emp => !employeesWithEntries.has(emp.id));
      
      absentOnDay.forEach(emp => {
        absences.push({
          date: dateStr,
          dateObj: date,
          employee_id: emp.id,
          employee_name: emp.user?.name || emp.name || `Colaborador #${emp.id}`,
          position: emp.position || '—',
        });
      });
    }
    
    return absences;
  };

  // Calculate data for chart
  const getChartData = () => {
    const now = new Date();
    const days = [];
    for (let i = period - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('pt-BR');
      const dayEntries = entries.filter(e => new Date(e.recorded_at).toLocaleDateString('pt-BR') === dateStr);
      const uniqueEmployees = new Set(dayEntries.map(e => e.employee_id)).size;
      days.push({
        label: date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
        count: uniqueEmployees,
        date: dateStr,
      });
    }
    return days;
  };

  // Draw chart
  useEffect(() => {
    if (loading || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const chartData = getChartData();
    const maxCount = Math.max(...chartData.map(d => d.count), 1);
    const padding = { top: 30, right: 20, bottom: 50, left: 40 };
    const chartWidth = rect.width - padding.left - padding.right;
    const chartHeight = rect.height - padding.top - padding.bottom;
    const barWidth = Math.min(40, (chartWidth / chartData.length) * 0.6);
    const gap = (chartWidth - barWidth * chartData.length) / (chartData.length + 1);

    ctx.clearRect(0, 0, rect.width, rect.height);

    // Grid lines
    ctx.strokeStyle = '#f3f4f6';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(rect.width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxCount - (maxCount / 4) * i).toString(), padding.left - 8, y + 4);
    }

    // Bars
    chartData.forEach((d, i) => {
      const x = padding.left + gap + i * (barWidth + gap);
      const barHeight = (d.count / maxCount) * chartHeight;
      const y = padding.top + chartHeight - barHeight;

      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, '#171717');
      gradient.addColorStop(1, '#404040');

      const radius = Math.min(6, barWidth / 2);
      ctx.beginPath();
      ctx.moveTo(x, y + barHeight);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.lineTo(x + barWidth - radius, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
      ctx.lineTo(x + barWidth, y + barHeight);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      if (d.count > 0) {
        ctx.fillStyle = '#171717';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.count.toString(), x + barWidth / 2, y - 8);
      }

      ctx.fillStyle = '#6b7280';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label, x + barWidth / 2, rect.height - padding.bottom + 20);
    });
  }, [loading, entries, period]);

  // Real absences data
  const absences = loading ? [] : getAbsenceData();
  
  // Stats
  const now = new Date();
  const periodStart = new Date(now);
  periodStart.setDate(periodStart.getDate() - period);
  const periodEntries = entries.filter(e => new Date(e.recorded_at) >= periodStart);
  
  const totalPresencas = new Set(
    periodEntries.filter(e => e.type === 'entry' || e.type === 'entrada').map(e => `${e.employee_id}-${new Date(e.recorded_at).toLocaleDateString('pt-BR')}`)
  ).size;
  const totalJustificativas = periodEntries.filter(e => e.type === 'justify').length;

  // Group absences by employee for summary
  const absencesByEmployee = {};
  absences.forEach(a => {
    if (!absencesByEmployee[a.employee_id]) {
      absencesByEmployee[a.employee_id] = { name: a.employee_name, position: a.position, count: 0, dates: [] };
    }
    absencesByEmployee[a.employee_id].count++;
    absencesByEmployee[a.employee_id].dates.push(a.date);
  });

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
            <BarChart3 size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">Relatórios</h1>
            <p className="text-sm text-neutral-500">Fluxo de trabalho e estatísticas</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[7, 15, 30].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${period === p ? 'bg-neutral-900 text-white shadow-md' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
            >
              {p} dias
            </button>
          ))}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex shrink-0 items-center justify-center">
            <Users size={22} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-900">{activeEmployees.length}</p>
            <p className="text-xs font-medium text-neutral-500">Colaboradores Ativos</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex shrink-0 items-center justify-center">
            <CheckCircle size={22} className="text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-900">{totalPresencas}</p>
            <p className="text-xs font-medium text-neutral-500">Presenças no período</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex shrink-0 items-center justify-center">
            <AlertTriangle size={22} className="text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-900">{absences.length}</p>
            <p className="text-xs font-medium text-neutral-500">Faltas no período</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex shrink-0 items-center justify-center">
            <TrendingUp size={22} className="text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-900">{totalJustificativas}</p>
            <p className="text-xs font-medium text-neutral-500">Justificativas</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">Fluxo de Trabalho</h2>
            <p className="text-sm text-neutral-500 mt-0.5">Colaboradores presentes por dia</p>
          </div>
        </div>
        <div className="w-full" style={{ height: '320px' }}>
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
      </div>

      {/* Real absences table */}
      {Object.keys(absencesByEmployee).length > 0 && (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm">
          <div className="p-6 border-b border-neutral-100">
            <h2 className="text-lg font-bold text-neutral-900">Faltas no Período</h2>
            <p className="text-sm text-neutral-500 mt-0.5">Colaboradores que não bateram ponto em dias úteis</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Colaborador</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Cargo</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Faltas</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Datas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {Object.values(absencesByEmployee)
                  .sort((a, b) => b.count - a.count)
                  .map((item, idx) => (
                    <tr key={idx} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                            <span className="text-xs font-semibold text-red-600">{item.name[0]?.toUpperCase()}</span>
                          </div>
                          <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-600">{item.position}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          {item.count} {item.count === 1 ? 'falta' : 'faltas'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-500">
                        <div className="flex flex-wrap gap-1">
                          {item.dates.slice(0, 5).map((d, i) => (
                            <span key={i} className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded text-xs font-medium">{d}</span>
                          ))}
                          {item.dates.length > 5 && (
                            <span className="text-xs text-neutral-400">+{item.dates.length - 5}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {Object.keys(absencesByEmployee).length === 0 && (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <CheckCircle size={44} className="text-emerald-300 mx-auto mb-3" />
          <p className="text-neutral-500 font-semibold text-sm">Sem Faltas no Período</p>
          <p className="text-neutral-400 text-xs mt-1">Todos os colaboradores bateram ponto nos dias úteis</p>
        </div>
      )}
    </div>
  );
}
