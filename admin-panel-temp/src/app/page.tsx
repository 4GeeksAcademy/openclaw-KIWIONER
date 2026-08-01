'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/Card';
import StatusBadge from '@/components/StatusBadge';
import type { Connection, Action } from '@/lib/types';

interface StatusData {
  connections: Connection[];
  uptime: number;
  version: string;
  workspaceSize: string;
  skillsCount: number;
  lastActions: Action[];
  config: {
    name: string;
    model: string;
    timezone: string;
    language: string;
    telegramBot: string;
    workspace: string;
  };
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(' ');
}

export default function DashboardPage() {
  const [data, setData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState('');

  useEffect(() => {
    const now = new Date();
    setTime(now.toLocaleString('es-ES', { timeZone: 'Europe/Madrid', hour12: false }));
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/status');
        if (!res.ok) throw new Error(`Error ${res.status}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar estado');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // refresh cada 30s
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-body-sm text-on-surface-variant">Cargando estado del sistema...</span>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-surface-container border border-status-error/30 rounded-xl p-6 max-w-xl mx-auto mt-12">
        <div className="flex items-center gap-3 mb-2">
          <span className="material-symbols-outlined text-status-error">error</span>
          <h2 className="font-headline-md text-headline-md text-on-surface">Error de conexión</h2>
        </div>
        <p className="text-body-sm text-on-surface-variant">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const activeCount = data?.connections.filter((c) => c.status === 'active').length ?? 0;
  const totalConnections = data?.connections.length ?? 0;
  const lastActions = data?.lastActions ?? [];

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Dashboard</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Resumen del workspace — {time}
          </p>
        </div>
        <div className="flex items-center gap-2 text-mono-label text-mono-label text-on-surface-variant">
          <span className={`w-2 h-2 rounded-full ${data ? 'bg-status-success' : 'bg-status-warning'}`} />
          {data ? 'En vivo' : 'Actualizando...'}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Conexiones Activas"
          value={`${activeCount}/${totalConnections}`}
          icon="power"
          status={activeCount === totalConnections ? 'success' : activeCount > 0 ? 'warning' : 'error'}
        >
          <span className="font-mono-label text-mono-label">{data?.version}</span>
        </Card>
        <Card
          title="Skills Instalados"
          value={data?.skillsCount ?? '...'}
          icon="extension"
          status="info"
        />
        <Card
          title="Uptime del Servidor"
          value={data ? formatUptime(data.uptime) : '...'}
          icon="timer"
          status="info"
        />
        <Card
          title="Workspace"
          value={data?.workspaceSize ?? '...'}
          icon="folder_open"
          status="info"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Estado de Conexiones — datos reales */}
        <div className="bg-surface-container border border-surface-border rounded-xl p-4">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-4">Estado de Conexiones</h2>
          {data ? (
            <div className="space-y-3">
              {data.connections.map((conn) => (
                <div key={conn.id} className="flex items-center justify-between py-2 border-b border-surface-border last:border-0">
                  <div>
                    <p className="text-body-base text-on-surface font-medium">{conn.name}</p>
                    <p className="text-body-sm text-on-surface-variant">{conn.description}</p>
                  </div>
                  <StatusBadge status={conn.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-sm text-on-surface-variant">Cargando...</p>
          )}
        </div>

        {/* Acciones Recientes — datos reales de git */}
        <div className="bg-surface-container border border-surface-border rounded-xl p-4">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-4">Últimos Cambios (Git)</h2>
          {lastActions.length > 0 ? (
            <div className="space-y-3">
              {lastActions.map((action) => (
                <div key={action.id} className="flex items-start gap-3 py-2 border-b border-surface-border last:border-0">
                  <span className="material-symbols-outlined text-[18px] mt-0.5 text-primary">commit</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-on-surface">{action.description}</p>
                    <p className="font-mono-label text-mono-label text-on-surface-variant">{action.id}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-sm text-on-surface-variant">Sin cambios recientes en git</p>
          )}
        </div>
      </div>
    </div>
  );
}