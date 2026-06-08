"use client";

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { Suspense, useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { getEmployees } from '@/lib/api';

function ConfirmadoContent() {
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'entrada';
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [now] = useState(new Date());

  useEffect(() => {
    async function loadEmployee() {
      try {
        const data = await getEmployees();
        const employees = data.data || data;
        const found = employees.find(emp => emp.user?.id === user?.id || emp.user_id === user?.id);
        if (found) setEmployee(found);
      } catch {
        setEmployee(null);
      }
    }
    if (user) loadEmployee();
  }, [user]);

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="max-w-lg mx-auto flex items-center justify-center min-h-[60vh]">
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-10 text-center w-full">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center">
            <CheckCircle size={44} className="text-emerald-600" />
          </div>
        </div>

        <h1 className="text-2xl font-black text-neutral-900 mb-1 tracking-tight">Ponto Batido</h1>
        <p className="text-neutral-500 text-sm mb-6">
          Sua {type === 'saida' ? 'saída' : 'entrada'} foi registrada com sucesso
        </p>

        <div className="bg-neutral-50 rounded-2xl border border-neutral-100 p-6 mb-8 text-left space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-450 border-b border-neutral-200/60 pb-2 mb-2">Comprovante de Registro</h3>
          
          <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
            <div>
              <p className="text-neutral-400 font-semibold mb-0.5">Colaborador</p>
              <p className="font-bold text-neutral-800">{user?.social_name || user?.name || 'Carregando...'}</p>
            </div>
            <div>
              <p className="text-neutral-400 font-semibold mb-0.5">Cargo</p>
              <p className="font-bold text-neutral-800">{employee?.position || '—'}</p>
            </div>
            <div>
              <p className="text-neutral-400 font-semibold mb-0.5">Matrícula</p>
              <p className="font-bold text-neutral-800">{employee?.employee_number || '—'}</p>
            </div>
            <div>
              <p className="text-neutral-400 font-semibold mb-0.5">Tipo</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide mt-0.5 ${
                type === 'saida' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}>
                {type === 'saida' ? 'Saída' : 'Entrada'}
              </span>
            </div>
            <div className="col-span-2 border-t border-neutral-200/40 pt-3 mt-1">
              <p className="text-neutral-400 font-semibold mb-0.5">Data e Hora do Registro</p>
              <p className="text-sm font-black text-neutral-900 font-mono">
                {formatDate(now)} às {formatTime(now)}
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/colaborador"
          className="inline-block bg-neutral-950 text-white px-10 py-3 rounded-xl font-bold text-sm hover:bg-neutral-850 transition-all duration-200 cursor-pointer shadow-sm"
        >
          Voltar ao Início
        </Link>
      </div>
    </div>
  );
}

export default function RegistroConfirmadoPage() {
  return (
    <Suspense fallback={
      <div className="max-w-lg mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin" />
      </div>
    }>
      <ConfirmadoContent />
    </Suspense>
  );
}
