import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { command } = await request.json();
    // TODO: ejecutar comando real en el servidor
    return NextResponse.json({
      id: Date.now().toString(),
      command,
      output: `$ ${command}\n[Simulado] Conecta con la API de terminal real para output en vivo.`,
      timestamp: new Date().toISOString(),
      exitCode: 0,
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error al ejecutar comando' }, { status: 500 });
  }
}