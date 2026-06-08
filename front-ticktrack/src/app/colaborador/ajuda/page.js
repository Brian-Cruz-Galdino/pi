"use client";

import { HelpCircle, Mail, Phone, MessageCircle } from 'lucide-react';

export default function AjudaPage() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
          <HelpCircle size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Central de Ajuda</h1>
          <p className="text-sm text-neutral-500">Precisa de ajuda? Estamos aqui para você</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-xl border border-border p-6 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail size={24} className="text-neutral-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 text-sm">Email</h3>
          <p className="text-xs text-neutral-500 mt-1">suporte@ticktrack.com</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Phone size={24} className="text-neutral-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 text-sm">Telefone</h3>
          <p className="text-xs text-neutral-500 mt-1">(11) 9999-9999</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-6 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <MessageCircle size={24} className="text-neutral-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 text-sm">Chat</h3>
          <p className="text-xs text-neutral-500 mt-1">Disponível em horário comercial</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-8">
        <h2 className="font-semibold text-neutral-900 mb-6">Perguntas Frequentes</h2>
        <div className="space-y-4">
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-medium text-neutral-900 text-sm">Como registrar meu ponto?</h3>
            <p className="text-sm text-neutral-500 mt-2">Acesse a página inicial e clique em "Registro Entrada" ou "Registro Saída". O sistema irá capturar automaticamente a data e hora do registro.</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-medium text-neutral-900 text-sm">Como justificar uma falta?</h3>
            <p className="text-sm text-neutral-500 mt-2">Na página inicial, clique em "Justificar Falta". Preencha o formulário com o motivo da ausência e envie para aprovação.</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-medium text-neutral-900 text-sm">Onde vejo meu histórico de pontos?</h3>
            <p className="text-sm text-neutral-500 mt-2">No menu lateral, clique em "Histórico de Pontos" para visualizar todos os seus registros, dias trabalhados e horas acumuladas.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
