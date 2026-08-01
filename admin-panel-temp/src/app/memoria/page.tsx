'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/Card';

interface MemFile {
  name: string;
  path: string;
  size: number;
  lastModified: string;
}

interface Commit {
  hash: string;
  message: string;
  date: string;
  author: string;
}

interface MemData {
  content: string;
  files: MemFile[];
  history: Commit[];
  size: number;
  path: string;
}

export default function MemoriaPage() {
  const [data, setData] = useState<MemData | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [historyTab, setHistoryTab] = useState<'editor' | 'historial'>('editor');

  const fetchMemory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/memoria');
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const json = await res.json();
      setData(json);
      setContent(json.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar memoria');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMemory();
  }, [fetchMemory]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      const res = await fetch('/api/memoria', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      fetchMemory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const filteredFiles = data?.files.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) ?? [];

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  function timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'ahora';
    if (mins < 60) return `hace ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `hace ${hours}h`;
    const days = Math.floor(hours / 24);
    return `hace ${days}d`;
  }

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-body-sm text-on-surface-variant">Cargando memoria...</span>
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
          onClick={fetchMemory}
          className="mt-4 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const history = data?.history ?? [];

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Memoria</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Visualizar y editar MEMORY.md — {data?.files.length ?? 0} archivos en /memory/
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMemory}
            className="flex items-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-3 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            Recargar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">
              {saving ? 'hourglass_top' : saved ? 'check' : 'save'}
            </span>
            {saving ? 'Guardando...' : saved ? 'Guardado ✓' : 'Guardar'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-surface-container border border-status-warning/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-warning">warning</span>
          <p className="text-body-sm text-on-surface-variant">{error}</p>
        </div>
      )}

      {saved && (
        <div className="bg-surface-container border border-status-success/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-success">check_circle</span>
          <p className="text-body-sm text-on-surface-variant">Cambios guardados y registrados en git</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Tabs: Editor / Historial */}
          <div className="flex items-center gap-1 mb-2">
            <button
              onClick={() => setHistoryTab('editor')}
              className={`px-3 py-1.5 rounded-xl font-mono-label text-mono-label transition-colors ${
                historyTab === 'editor'
                  ? 'bg-primary/10 text-primary border border-primary/30'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">edit</span>
                Editor
              </span>
            </button>
            <button
              onClick={() => setHistoryTab('historial')}
              className={`px-3 py-1.5 rounded-xl font-mono-label text-mono-label transition-colors ${
                historyTab === 'historial'
                  ? 'bg-primary/10 text-primary border border-primary/30'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">history</span>
                Historial ({history.length})
              </span>
            </button>
          </div>

          {historyTab === 'editor' ? (
            <div className="bg-surface-container border border-surface-border rounded-xl">
              <div className="flex items-center justify-between px-4 py-2 border-b border-surface-border">
                <span className="font-mono-label text-mono-label text-on-surface-variant">MEMORY.md</span>
                <span className="font-mono-label text-mono-label text-on-surface-variant">
                  {content.length} caracteres
                </span>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-[600px] bg-transparent text-body-sm text-on-surface font-mono-data p-4 border-none outline-none resize-none"
                style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', lineHeight: '1.5' }}
                spellCheck={false}
              />
            </div>
          ) : (
            <div className="bg-surface-container border border-surface-border rounded-xl overflow-hidden">
              <div className="px-4 py-2 border-b border-surface-border flex items-center justify-between">
                <span className="font-mono-label text-mono-label text-on-surface-variant">
                  Historial de cambios (git log)
                </span>
                <span className="font-mono-label text-mono-label text-on-surface-variant">
                  {history.length} commits
                </span>
              </div>
              <div className="divide-y divide-surface-border max-h-[600px] overflow-y-auto">
                {history.length === 0 ? (
                  <div className="p-8 text-center">
                    <span className="material-symbols-outlined text-[40px] text-on-surface-variant mb-2">history</span>
                    <p className="text-body-sm text-on-surface-variant">No hay historial de cambios todavía</p>
                    <p className="font-mono-label text-mono-label text-on-surface-variant mt-1">
                      Guarda la memoria para crear el primer registro
                    </p>
                  </div>
                ) : (
                  history.map((commit, i) => (
                    <div key={commit.hash} className="px-4 py-3 hover:bg-surface-container-high transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[16px] text-primary">commit</span>
                          </div>
                          {i < history.length - 1 && (
                            <div className="w-px flex-1 bg-surface-border min-h-[20px]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <code className="font-mono-data text-mono-data text-primary">{commit.hash}</code>
                            <span className="font-mono-label text-mono-label text-on-surface-variant">
                              {commit.author}
                            </span>
                          </div>
                          <p className="text-body-sm text-on-surface mt-1">{commit.message}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono-label text-mono-label text-on-surface-variant">
                              {formatDate(commit.date)}
                            </span>
                            <span className="font-mono-label text-mono-label text-on-surface-variant">·</span>
                            <span className="font-mono-label text-mono-label text-on-surface-variant">
                              {timeAgo(commit.date)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card title="Archivos de Memoria" icon="folder">
            <div className="mb-3">
              <div className="flex items-center gap-2 bg-surface-container-high rounded-lg px-3 py-1.5">
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">search</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar archivos..."
                  className="bg-transparent border-none outline-none text-body-sm text-on-surface placeholder:text-on-surface-variant w-full"
                />
              </div>
            </div>
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {filteredFiles.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant py-4 text-center">Sin resultados</p>
              ) : (
                filteredFiles.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-container-high cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      {file.name === 'MEMORY.md' ? 'memory' : 'description'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-body-sm text-on-surface truncate">{file.name}</p>
                      <p className="font-mono-label text-mono-label text-on-surface-variant">
                        {formatSize(file.size)} · {formatDate(file.lastModified)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
          <Card title="Información" icon="info">
            <div className="space-y-2 text-body-sm mt-2">
              <p className="text-on-surface-variant">
                Ruta: <span className="text-on-surface font-mono-data text-mono-data truncate block">{data?.path}</span>
              </p>
              <p className="text-on-surface-variant">
                Tamaño: <span className="text-on-surface">{data ? formatSize(data.size) : '...'}</span>
              </p>
              <p className="text-on-surface-variant">
                Archivos: <span className="text-on-surface">{data?.files.length ?? 0}</span>
              </p>
              <p className="text-on-surface-variant">
                Commits: <span className="text-on-surface">{data?.history.length ?? 0}</span>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}