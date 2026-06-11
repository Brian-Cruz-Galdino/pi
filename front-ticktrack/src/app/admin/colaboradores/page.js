"use client";

import { useState, useEffect } from 'react';
import { Users, Search, Plus, X, CheckCircle, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import { getEmployees, getWorkSchedules, createUser, createEmployee, updateUser, updateEmployee, deleteEmployee, deleteUser } from '@/lib/api';

export default function ColaboradoresPage() {
  const [employees, setEmployees] = useState([]);
  const [workSchedules, setWorkSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isCreating, setIsCreating] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', cpf: '', position: '', work_schedule_id: '', is_admin: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', cpf: '', position: '', work_schedule_id: '', is_admin: false });
    setEditingEmployee(null);
  };

  const loadData = async () => {
    try {
      const [empData, wsData] = await Promise.all([getEmployees(), getWorkSchedules()]);
      setEmployees(Array.isArray(empData.data || empData) ? (empData.data || empData) : []);
      setWorkSchedules(Array.isArray(wsData.data || wsData) ? (wsData.data || wsData) : []);
    } catch {
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartEdit = (emp) => {
    setEditingEmployee(emp);
    setIsCreating(true);
    setFormData({
      name: emp.user?.name || '',
      email: emp.user?.email || '',
      password: '',
      cpf: emp.cpf || '',
      position: emp.position || '',
      work_schedule_id: emp.work_schedule_id?.toString() || '',
      is_admin: false,
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (emp) => {
    setDeletingEmployee(null);
    setSubmitting(true);
    setError('');
    try {
      const uid = emp.user_id || emp.user?.id;
      await deleteEmployee(emp.id);
      if (uid) {
        try { await deleteUser(uid); } catch { /* user might already be deleted */ }
      }
      setSuccess('Colaborador excluído com sucesso!');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao excluir colaborador.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      if (editingEmployee) {
        // Update existing
        const uid = editingEmployee.user_id || editingEmployee.user?.id;
        const userData = { name: formData.name, email: formData.email };
        if (formData.password) userData.password = formData.password;
        await updateUser(uid, userData);

        await updateEmployee(editingEmployee.id, {
          position: formData.position,
          cpf: formData.cpf,
          work_schedule_id: parseInt(formData.work_schedule_id),
        });

        setSuccess('Colaborador atualizado com sucesso!');
      } else {
        // Create new
        const today = new Date().toISOString().split('T')[0];
        const userRes = await createUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.is_admin ? 'admin' : 'user',
        });
        const userId = userRes.data?.id || userRes.id;
        
        await createEmployee({
          user_id: userId,
          name: formData.name,
          cpf: formData.cpf || '00000000000',
          employee_number: `EMP-${Date.now()}`,
          position: formData.position,
          hired_at: today,
          work_schedule_id: parseInt(formData.work_schedule_id),
          is_active: true,
        });

        setSuccess('Colaborador cadastrado com sucesso!');
      }

      setIsCreating(false);
      resetForm();
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao salvar colaborador.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = employees.filter(emp => {
    const name = emp.user?.name || '';
    const email = emp.user?.email || '';
    const position = emp.position || '';
    const term = search.toLowerCase();
    return name.toLowerCase().includes(term) || email.toLowerCase().includes(term) || position.toLowerCase().includes(term);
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
        {!isCreating && (
          <button
            onClick={() => { setIsCreating(true); resetForm(); setError(''); }}
            className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all"
          >
            <Plus size={18} />
            Novo Colaborador
          </button>
        )}
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setDeletingEmployee(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <Trash2 size={24} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Excluir Colaborador</h3>
                <p className="text-sm text-neutral-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Tem certeza que deseja excluir <strong>{deletingEmployee.user?.name}</strong>? 
              Todos os dados deste colaborador serão removidos.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeletingEmployee(null)} className="px-5 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors">
                Cancelar
              </button>
              <button onClick={() => handleDelete(deletingEmployee)} className="bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-all">
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {isCreating && (
        <div className="bg-white rounded-xl border border-neutral-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 border-b border-neutral-100 pb-4">
            <h2 className="text-lg font-bold text-neutral-900">
              {editingEmployee ? 'Editar Colaborador' : 'Cadastrar Novo Colaborador'}
            </h2>
            <button
              onClick={() => { setIsCreating(false); resetForm(); }}
              className="p-2 text-neutral-400 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500">Dados do Usuário</h3>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Nome Completo</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Senha Provisória {editingEmployee && <span className="text-neutral-400 font-normal">(deixe em branco para manter)</span>}
                  </label>
                  <input
                    required={!editingEmployee}
                    type="password"
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                    placeholder={editingEmployee ? '••••••••' : ''}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">CPF</label>
                  <input
                    type="text"
                    value={formData.cpf}
                    onChange={(e) => setFormData({...formData, cpf: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                    placeholder="000.000.000-00"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500">Dados Profissionais</h3>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Cargo</label>
                  <input
                    required
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Escala de Trabalho</label>
                  <select
                    required
                    value={formData.work_schedule_id}
                    onChange={(e) => setFormData({...formData, work_schedule_id: e.target.value})}
                    className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                  >
                    <option value="">Selecione...</option>
                    {workSchedules.map(ws => (
                      <option key={ws.id} value={ws.id}>{ws.name}</option>
                    ))}
                  </select>
                </div>
                {!editingEmployee && (
                  <div className="pt-2">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={formData.is_admin}
                          onChange={(e) => setFormData({...formData, is_admin: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-neutral-200 rounded-full peer-checked:bg-neutral-900 transition-colors duration-200" />
                        <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 peer-checked:translate-x-5" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-neutral-700">Administrador</span>
                        <p className="text-xs text-neutral-400">Terá acesso ao painel administrativo</p>
                      </div>
                    </label>
                  </div>
                )}
                <div className="bg-neutral-50 border border-neutral-100 rounded-lg p-3">
                  <p className="text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-600">Data de Admissão:</span> será definida automaticamente como a data de hoje ao criar o colaborador.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => { setIsCreating(false); resetForm(); }}
                className="px-6 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg mr-3 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-neutral-900 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-all disabled:opacity-50"
              >
                {submitting ? 'Salvando...' : (editingEmployee ? 'Atualizar Colaborador' : 'Salvar Colaborador')}
              </button>
            </div>
          </form>
        </div>
      )}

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
                <tr className="border-b border-border bg-neutral-50/50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Nome</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Email</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Cargo</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Admissão</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Escala</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Ações</th>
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
                        <p className="text-sm font-medium text-neutral-900">{emp.user?.name || '—'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.user?.email || '—'}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.position || '—'}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600">
                      {emp.hired_at ? new Date(emp.hired_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-600">{emp.work_schedule?.name || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        emp.is_active
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {emp.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStartEdit(emp)}
                          className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-all"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeletingEmployee(emp)}
                          className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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
