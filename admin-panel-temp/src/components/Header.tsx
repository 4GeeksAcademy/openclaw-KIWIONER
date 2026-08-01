'use client';

import { usePathname } from 'next/navigation';

function getBreadcrumbs(pathname: string): { label: string; href: string }[] {
  const segments = pathname.split('/').filter(Boolean);
  const map: Record<string, string> = {
    memoria: 'Memoria',
    telegram: 'Telegram',
    'google-docs': 'Google Docs',
    calendario: 'Calendario',
    terminal: 'Terminal',
    archivos: 'Archivos',
    skills: 'Skills',
    configuracion: 'Configuración',
  };

  const crumbs = [{ label: 'Dashboard', href: '/' }];
  let current = '';
  for (const seg of segments) {
    current += `/${seg}`;
    crumbs.push({ label: map[seg] || seg, href: current });
  }
  return crumbs;
}

export default function Header() {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <header className="bg-surface-container-low border-b border-surface-border h-14 flex items-center px-6 gap-4 fixed top-0 left-[240px] right-0 z-10">
      <nav className="flex items-center gap-2 text-body-sm" aria-label="Breadcrumb">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-2">
            {i > 0 && (
              <span className="material-symbols-outlined text-[14px] text-outline">
                chevron_right
              </span>
            )}
            <span
              className={
                i === breadcrumbs.length - 1
                  ? 'text-on-surface font-medium'
                  : 'text-on-surface-variant'
              }
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-2 bg-surface-container-high rounded-xl px-3 py-1.5">
          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">search</span>
          <input
            type="text"
            placeholder="Buscar..."
            className="bg-transparent border-none outline-none text-body-sm text-on-surface placeholder:text-on-surface-variant w-40"
          />
        </div>
      </div>
    </header>
  );
}