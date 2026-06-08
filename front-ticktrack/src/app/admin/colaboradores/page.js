"use client";

import { useState, useEffect } from 'react';
import { Users, Search, Plus } from 'lucide-react';
import { getEmployees } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';

export default function ColaboradoresPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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

  const filtered = employees.filter(emp => {
    const name = emp.user?.name || '';
    const cpf = emp.cpf || '';
    const position = emp.position || '';
    const term = search.toLowerCase();
    return name.toLowerCase().includes(term) || cpf.includes(term) || position.toLowerCase().includes(term);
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
            <Users size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-neutral-900">Colaboradores</h1>
            <p className="text-sm text-neutral-500">{employees.length} colaboradores cadastrados</p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border">
        <div className="p-4 border-b border-border">
          <div className="relative max-w-sm">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              id="search-employees"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar colaborador..."
              className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-neutral-400">Nenhum colaborador encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Nome</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">CPF</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Cargo</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Admissão</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Matrícula</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center">
                          <span className="text-xs font-semibold text-neutral-600">
                            {(emp.user?.name || '?')[0].toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-neutral-900">{emp.user?.name || '—'}</p>
                          <p className="text-xs text-neutral-500">{emp.user?.email || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.cpf || '—'}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.position || '—'}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">
                      {emp.hired_at ? new Date(emp.hired_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.employee_number || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        emp.is_active
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {emp.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
