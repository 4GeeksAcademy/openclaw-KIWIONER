import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    history: [
      { id: '1', from: 'Matias', text: 'muestrame la lista de skills', timestamp: '2026-07-25T10:06:00Z', direction: 'received' },
      { id: '2', from: 'kiwi-Kai', text: 'Claro, aquí tienes la lista...', timestamp: '2026-07-25T10:06:05Z', direction: 'sent' },
    ],
  });
}

export async function POST(request: Request) {
  try {
    const { text } = await request.json();
    // TODO: enviar por Telegram real vía mcporter
    return NextResponse.json({ id: Date.now().toString(), text, timestamp: new Date().toISOString(), direction: 'sent', from: 'kiwi-Kai' });
  } catch (err) {
    return NextResponse.json({ error: 'Error al enviar mensaje' }, { status: 500 });
  }
}