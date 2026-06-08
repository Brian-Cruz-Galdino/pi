"use client";

import { useAuth } from '@/lib/auth';
import { User } from 'lucide-react';

export default function Header() {
  const { user } = useAuth();
  const displayName = user?.social_name || user?.name || 'Usuário';

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-end px-8 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <span className="text-sm text-neutral-600">
          Olá, <span className="font-semibold text-neutral-900">{displayName}</span>
        </span>
        <div className="w-10 h-10 rounded-full bg-neutral-100 border-2 border-neutral-200 flex items-center justify-center">
          <User size={20} className="text-neutral-500" />
        </div>
      </div>
    </header>
  );
}
