'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SidebarItem } from '@/lib/types';

const navItems: SidebarItem[] = [
  { label: 'Dashboard', href: '/', icon: 'dashboard' },
  { label: 'Memoria', href: '/memoria', icon: 'psychology' },
  { label: 'Telegram', href: '/telegram', icon: 'chat' },
  { label: 'Google Docs', href: '/google-docs', icon: 'description' },
  { label: 'Calendario', href: '/calendario', icon: 'calendar_month' },
  { label: 'Terminal', href: '/terminal', icon: 'terminal' },
  { label: 'Archivos', href: '/archivos', icon: 'folder' },
  { label: 'Skills', href: '/skills', icon: 'extension' },
  { label: 'Configuración', href: '/configuracion', icon: 'settings' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="bg-surface-container-lowest border-r border-surface-border flex flex-col h-screen fixed left-0 top-0 w-[240px] z-20">
      <div className="px-gutter pt-6 pb-4">
        <h1 className="font-headline-md text-headline-md text-primary">AgentHub</h1>
        <p className="font-mono-label text-mono-label text-on-surface-variant mt-1">Admin Panel</p>
      </div>

      <ul className="flex-1 overflow-y-auto px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl font-body-sm text-body-base transition-all duration-100 ${
                  isActive
                    ? 'bg-primary/10 text-primary border-l-2 border-primary pl-[calc(12px-2px)]'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto px-3 pb-4">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-surface-container border border-surface-border">
          <div className="w-2 h-2 rounded-full bg-status-success" />
          <div className="flex-1 min-w-0">
            <p className="font-mono-label text-mono-label text-on-surface">kiwi-Kai</p>
            <p className="font-mono-label text-mono-label text-on-surface-variant">Online</p>
          </div>
        </div>
      </div>
    </nav>
  );
}