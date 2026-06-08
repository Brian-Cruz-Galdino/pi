"use client";

import { BarChart3 } from 'lucide-react';

export default function RelatoriosPage() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
          <BarChart3 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Relatórios</h1>
          <p className="text-sm text-neutral-500">Visualize relatórios do sistema</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BarChart3 size={32} className="text-neutral-400" />
        </div>
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">Em Desenvolvimento</h2>
        <p className="text-sm text-neutral-500">Os relatórios estarão disponíveis em breve.</p>
      </div>
    </div>
  );
}
