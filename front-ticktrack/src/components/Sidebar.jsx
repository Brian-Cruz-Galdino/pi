"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Clock, User, LogOut, Users, FileText, BarChart3, Calendar, Fingerprint } from 'lucide-react';
import { useAuth } from '@/lib/auth';

const collaboratorMenu = [
  { label: 'Início', href: '/colaborador', icon: Home },
  { label: 'Histórico de Pontos', href: '/colaborador/historico', icon: Clock },
  { label: 'Perfil', href: '/colaborador/perfil', icon: User },
];

const adminMenu = [
  { label: 'Início', href: '/admin', icon: Home },
  { label: 'Meu Ponto', href: '/admin/meu-ponto', icon: Fingerprint },
  { label: 'Colaboradores', href: '/admin/colaboradores', icon: Users },
  { label: 'Gestão de Pontos', href: '/admin/justificativas', icon: FileText },
  { label: 'Relatórios', href: '/admin/relatorios', icon: BarChart3 },
  { label: 'Horários de Trabalho', href: '/admin/horarios', icon: Calendar },
];

export default function Sidebar({ variant = 'collaborator' }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const menu = variant === 'admin' ? adminMenu : collaboratorMenu;

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar flex flex-col z-50">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center bg-white text-neutral-950 w-10 h-10 rounded-lg font-black text-lg tracking-tighter shadow-sm">
            CF
          </div>
          <div className="text-lg font-black tracking-tight text-white leading-none">
            MOEMA
            <span className="block text-[8px] font-semibold text-neutral-400 tracking-widest mt-0.5">CROSSFIT</span>
          </div>
        </div>
        <p className="text-neutral-400 text-[10px] uppercase font-semibold tracking-wider mt-3">Sistema de Ponto</p>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-active text-white'
                  : 'text-neutral-400 hover:bg-sidebar-hover hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 w-full"
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>

      <div className="p-4 border-t border-white/10">
        <p className="text-neutral-500 text-xs text-center">Desenvolvido por TechTeam</p>
      </div>
    </aside>
  );
}
