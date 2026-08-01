'use client';

import { useState } from 'react';
import Card from '@/components/Card';
import StatusBadge from '@/components/StatusBadge';

export default function TelegramPage() {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (!message.trim()) return;
    // TODO: conectar con API real
    setSent(true);
    setMessage('');
    setTimeout(() => setSent(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Telegram</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">Enviar mensajes y ver historial del bot</p>
        </div>
        <StatusBadge status="active" label="@kiwionerdev_bot - Online" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Historial de Conversaciones" icon="chat" className="h-full">
            <div className="space-y-3 mt-2">
              <div className="flex items-start gap-3 p-3 bg-surface-container-high rounded-xl">
                <span className="material-symbols-outlined text-[18px] text-primary mt-0.5">person</span>
                <div>
                  <p className="text-body-sm text-on-surface font-medium">Matias</p>
                  <p className="text-body-sm text-on-surface-variant">muestrame la lista de skills que tenemos disponibles</p>
                  <p className="font-mono-label text-mono-label text-on-surface-variant mt-1">2026-07-25 10:06</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-surface-container-high rounded-xl">
                <span className="material-symbols-outlined text-[18px] text-status-success mt-0.5">smart_toy</span>
                <div>
                  <p className="text-body-sm text-on-surface font-medium">kiwi-Kai</p>
                  <p className="text-body-sm text-on-surface-variant">Claro, aquí tienes la lista de skills disponibles...</p>
                  <p className="font-mono-label text-mono-label text-on-surface-variant mt-1">2026-07-25 10:06</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Enviar Mensaje" icon="send">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe un mensaje para enviar por Telegram..."
              className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none resize-none h-24 mt-2"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              className="w-full mt-3 flex items-center justify-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px]">send</span>
              {sent ? 'Enviado' : 'Enviar'}
            </button>
          </Card>
          <Card title="Info del Bot" icon="info">
            <div className="space-y-2 text-body-sm mt-2">
              <p className="text-on-surface-variant">Bot: <span className="text-on-surface">@kiwionerdev_bot</span></p>
              <p className="text-on-surface-variant">Usuario: <span className="text-on-surface">Matias</span></p>
              <p className="text-on-surface-variant">Estado: <StatusBadge status="active" /></p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}