'use client';

import { useState, useEffect, useCallback } from 'react';
import Card from '@/components/Card';

interface GoogleDoc {
  id: string;
  title: string;
  modifiedTime: string;
  url: string;
}

interface DocDetail {
  id: string;
  title: string;
  plainText: string;
  url: string;
}

export default function GoogleDocsPage() {
  const [docs, setDocs] = useState<GoogleDoc[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);

  const fetchDocs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/docs');
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const json = await res.json();
      setDocs(json.docs ?? []);
      if (json.docs?.length > 0 && !selectedDoc) {
        // Auto-select first doc
        handleSelectDoc(json.docs[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar documentos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  const handleSelectDoc = async (doc: GoogleDoc) => {
    if (selectedDoc?.id === doc.id) return;
    try {
      setLoadingContent(true);
      const res = await fetch(`/api/docs?id=${doc.id}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const json = await res.json();
      setSelectedDoc(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar contenido');
    } finally {
      setLoadingContent(false);
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    try {
      setCreating(true);
      setCreated(false);
      const res = await fetch('/api/docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      setNewTitle('');
      setNewContent('');
      setCreated(true);
      setTimeout(() => setCreated(false), 3000);
      fetchDocs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear documento');
    } finally {
      setCreating(false);
    }
  };

  const filteredDocs = docs.filter(d =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  if (loading && docs.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-body-sm text-on-surface-variant">Cargando documentos...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Google Docs</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Documentos reales de Google Drive — {docs.length} docs encontrados
          </p>
        </div>
        <button
          onClick={fetchDocs}
          className="flex items-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-3 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">refresh</span>
          Recargar
        </button>
      </div>

      {error && (
        <div className="bg-surface-container border border-status-warning/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-warning">warning</span>
          <p className="text-body-sm text-on-surface-variant">{error}</p>
        </div>
      )}

      {created && (
        <div className="bg-surface-container border border-status-success/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-success">check_circle</span>
          <p className="text-body-sm text-on-surface-variant">Documento creado correctamente en Google Drive</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Lista de documentos */}
          <Card title="Documentos Recientes" icon="description">
            <div className="mb-3">
              <div className="flex items-center gap-2 bg-surface-container-high rounded-lg px-3 py-1.5">
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">search</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar documentos..."
                  className="bg-transparent border-none outline-none text-body-sm text-on-surface placeholder:text-on-surface-variant w-full"
                />
              </div>
            </div>
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {filteredDocs.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant py-4 text-center">
                  {searchQuery ? 'Sin resultados' : 'No hay documentos'}
                </p>
              ) : (
                filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => handleSelectDoc(doc)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                      selectedDoc?.id === doc.id
                        ? 'bg-primary/10 border border-primary/30'
                        : 'hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="material-symbols-outlined text-[24px] text-primary flex-shrink-0">description</span>
                      <div className="min-w-0">
                        <p className="text-body-sm text-on-surface font-medium truncate">{doc.title}</p>
                        <p className="font-mono-label text-mono-label text-on-surface-variant">
                          {formatDate(doc.modifiedTime)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-shrink-0 p-1 hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant hover:text-primary">open_in_new</span>
                    </a>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Visor de documento seleccionado */}
          <Card
            title={selectedDoc?.title || 'Vista previa'}
            icon={selectedDoc ? 'visibility' : 'article'}
          >
            {loadingContent ? (
              <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-body-sm text-on-surface-variant">Cargando contenido...</span>
                </div>
              </div>
            ) : selectedDoc ? (
              <div className="space-y-3">
                {selectedDoc.plainText ? (
                  <div className="bg-surface-container-high rounded-xl p-4 max-h-96 overflow-y-auto">
                    <pre className="text-body-sm text-on-surface whitespace-pre-wrap font-sans" style={{ fontFamily: 'inherit' }}>
                      {selectedDoc.plainText}
                    </pre>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <span className="material-symbols-outlined text-[32px] text-on-surface-variant mb-2">description</span>
                    <p className="text-body-sm text-on-surface-variant">El documento está vacío o no se pudo leer el contenido</p>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <a
                    href={selectedDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    Abrir en Google Docs
                  </a>
                  <button
                    onClick={() => setSelectedDoc(null)}
                    className="text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Cerrar vista
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant mb-2">description</span>
                <p className="text-body-sm text-on-surface-variant">Selecciona un documento para ver su contenido</p>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Crear Documento" icon="note_add">
            <div className="mt-2 space-y-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Título del documento"
                className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:border-primary/50 transition-colors"
              />
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Contenido en Markdown (opcional)"
                className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none resize-none h-28 focus:border-primary/50 transition-colors"
              />
              <button
                onClick={handleCreate}
                disabled={creating || !newTitle.trim()}
                className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {creating ? 'hourglass_top' : 'add'}
                </span>
                {creating ? 'Creando...' : 'Crear en Google Drive'}
              </button>
            </div>
          </Card>
          <Card title="Estadísticas" icon="analytics">
            <div className="space-y-2 text-body-sm mt-2">
              <p className="text-on-surface-variant">
                Documentos totales: <span className="text-on-surface font-medium">{docs.length}</span>
              </p>
              {docs.length > 0 && (
                <>
                  <p className="text-on-surface-variant">
                    Último: <span className="text-on-surface truncate block">{docs[0].title}</span>
                  </p>
                  <p className="text-on-surface-variant">
                    Modificado: <span className="text-on-surface">{formatDate(docs[0].modifiedTime)}</span>
                  </p>
                </>
              )}
              {selectedDoc && (
                <div className="pt-2 border-t border-surface-border">
                  <p className="text-on-surface-variant">
                    Seleccionado: <span className="text-on-surface truncate block">{selectedDoc.title}</span>
                  </p>
                  <p className="text-on-surface-variant">
                    Caracteres: <span className="text-on-surface">{selectedDoc.plainText.length}</span>
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}