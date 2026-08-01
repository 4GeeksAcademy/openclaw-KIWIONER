'use client';

import Card from '@/components/Card';

const files = [
  { name: 'SOUL.md', path: '/SOUL.md', type: 'file' as const, size: '1.7 KB', modified: '2026-07-25' },
  { name: 'AGENTS.md', path: '/AGENTS.md', type: 'file' as const, size: '5.2 KB', modified: '2026-07-25' },
  { name: 'USER.md', path: '/USER.md', type: 'file' as const, size: '561 B', modified: '2026-07-25' },
  { name: 'IDENTITY.md', path: '/IDENTITY.md', type: 'file' as const, size: '1.3 KB', modified: '2026-07-25' },
  { name: 'TOOLS.md', path: '/TOOLS.md', type: 'file' as const, size: '982 B', modified: '2026-07-25' },
  { name: 'HEARTBEAT.md', path: '/HEARTBEAT.md', type: 'file' as const, size: '423 B', modified: '2026-07-25' },
  { name: 'memory/', path: '/memory/', type: 'directory' as const, modified: '2026-07-25' },
  { name: 'admin-panel/', path: '/admin-panel/', type: 'directory' as const, modified: '2026-07-26' },
];

export default function ArchivosPage() {
  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Archivos</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">Explorador del workspace</p>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-high rounded-xl px-3 py-1.5">
          <span className="material-symbols-outlined text-[16px] text-on-surface-variant">search</span>
          <input
            type="text"
            placeholder="Buscar archivos..."
            className="bg-transparent border-none outline-none text-body-sm text-on-surface placeholder:text-on-surface-variant w-40"
          />
        </div>
      </div>

      <Card title="Workspace" icon="folder_open">
        <div className="mt-2">
          <div className="flex items-center gap-2 p-2 text-mono-label text-mono-label text-on-surface-variant border-b border-surface-border">
            <span className="w-8" />
            <span className="flex-1">Nombre</span>
            <span className="w-24 text-right">Tamaño</span>
            <span className="w-28 text-right">Modificado</span>
          </div>
          {files.map((file) => (
            <div
              key={file.path}
              className="flex items-center gap-2 p-2 text-body-sm hover:bg-surface-container-high rounded-lg cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] w-8 text-center text-primary">
                {file.type === 'directory' ? 'folder' : 'description'}
              </span>
              <span className="flex-1 text-on-surface">{file.name}</span>
              <span className="w-24 text-right text-on-surface-variant">{file.size || '—'}</span>
              <span className="w-28 text-right text-on-surface-variant">{file.modified}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}