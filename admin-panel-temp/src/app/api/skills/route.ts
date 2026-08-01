import { NextResponse } from 'next/server';

export async function GET() {
  const skills = [
    { name: 'browser-automation', description: 'Control de navegador web', enabled: true },
    { name: 'canvas', description: 'Presentar HTML en canvases', enabled: true },
    { name: 'clawhub', description: 'Buscar e instalar skills', enabled: true },
    { name: 'telegram-messaging', description: 'Bot de Telegram', enabled: true },
    { name: 'weather', description: 'Clima y pronósticos', enabled: true },
    { name: 'mcporter', description: 'Servidores MCP', enabled: true },
    { name: 'spike', description: 'Prototipos rápidos', enabled: true },
    { name: 'taskflow', description: 'Tareas multi-paso', enabled: true },
  ];

  return NextResponse.json(skills);
}

export async function PATCH(request: Request) {
  try {
    const { name, enabled } = await request.json();
    // TODO: toggle skill real
    return NextResponse.json({ name, enabled });
  } catch (err) {
    return NextResponse.json({ error: 'Error al actualizar skill' }, { status: 500 });
  }
}