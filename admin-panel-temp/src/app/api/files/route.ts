import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path') || '/';

  // TODO: leer directorio real del workspace
  const files = [
    { name: 'SOUL.md', path: '/SOUL.md', type: 'file', size: 1715, lastModified: '2026-07-25' },
    { name: 'AGENTS.md', path: '/AGENTS.md', type: 'file', size: 5200, lastModified: '2026-07-25' },
    { name: 'USER.md', path: '/USER.md', type: 'file', size: 561, lastModified: '2026-07-25' },
    { name: 'memory', path: '/memory', type: 'directory', lastModified: '2026-07-25' },
    { name: 'admin-panel', path: '/admin-panel', type: 'directory', lastModified: '2026-07-26' },
  ];

  return NextResponse.json(files);
}