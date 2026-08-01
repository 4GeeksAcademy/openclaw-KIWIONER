'use client';

import Card from '@/components/Card';

export default function ConfiguracionPage() {
  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Configuración</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">Ajustes del agente y conexiones</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors">
          <span className="material-symbols-outlined text-[16px]">save</span>
          Guardar Cambios
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Agente" icon="smart_toy">
          <div className="mt-2 space-y-4">
            <div>
              <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Nombre del agente</label>
              <input type="text" defaultValue="kiwi-Kai" className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none" />
            </div>
            <div>
              <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Modelo</label>
              <input type="text" defaultValue="deepseek/deepseek-v4-flash" className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none" />
            </div>
            <div>
              <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Zona horaria</label>
              <input type="text" defaultValue="Europe/Madrid" className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none" />
            </div>
            <div>
              <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Idioma</label>
              <input type="text" defaultValue="español" className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none" />
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Conexiones" icon="settings_ethernet">
            <div className="mt-2 space-y-3">
              <div className="flex items-center justify-between p-2 bg-surface-container-high rounded-lg">
                <span className="text-body-sm text-on-surface">Telegram Bot</span>
                <span className="w-2 h-2 rounded-full bg-status-success" />
              </div>
              <div className="flex items-center justify-between p-2 bg-surface-container-high rounded-lg">
                <span className="text-body-sm text-on-surface">Composio MCP</span>
                <span className="w-2 h-2 rounded-full bg-status-success" />
              </div>
              <div className="flex items-center justify-between p-2 bg-surface-container-high rounded-lg">
                <span className="text-body-sm text-on-surface">Tailscale</span>
                <span className="w-2 h-2 rounded-full bg-status-success" />
              </div>
              <div className="flex items-center justify-between p-2 bg-surface-container-high rounded-lg">
                <span className="text-body-sm text-on-surface">Caddy (HTTPS)</span>
                <span className="w-2 h-2 rounded-full bg-status-success" />
              </div>
            </div>
          </Card>

          <Card title="Apariencia" icon="palette">
            <div className="mt-2 flex items-center justify-between">
              <span className="text-body-sm text-on-surface">Modo Oscuro</span>
              <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}