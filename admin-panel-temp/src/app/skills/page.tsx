'use client';

import Card from '@/components/Card';

const skills = [
  { name: 'browser-automation', description: 'Control de navegador web', status: true },
  { name: 'canvas', description: 'Presentar HTML en canvases', status: true },
  { name: 'clawhub', description: 'Buscar e instalar skills', status: true },
  { name: 'diagram-maker', description: 'Diagramas SVG/HTML', status: true },
  { name: 'healthcheck', description: 'Auditoría de seguridad del host', status: true },
  { name: 'mcporter', description: 'Servidores MCP', status: true },
  { name: 'meme-maker', description: 'Generar memes', status: true },
  { name: 'node-connect', description: 'Diagnóstico de nodos', status: true },
  { name: 'node-inspect-debugger', description: 'Debug de Node.js', status: true },
  { name: 'notion', description: 'API de Notion', status: true },
  { name: 'python-debugpy', description: 'Debug de Python', status: true },
  { name: 'skill-creator', description: 'Crear y editar skills', status: true },
  { name: 'spike', description: 'Prototipos rápidos', status: true },
  { name: 'taskflow', description: 'Tareas multi-paso', status: true },
  { name: 'taskflow-inbox-triage', description: 'Triage de inbox', status: true },
  { name: 'telegram-messaging', description: 'Bot de Telegram', status: true },
  { name: 'tmux', description: 'Control de tmux', status: true },
  { name: 'weather', description: 'Clima y pronósticos', status: true },
];

export default function SkillsPage() {
  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Skills</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">Skills del sistema instalados ({skills.length})</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors">
          <span className="material-symbols-outlined text-[16px]">add</span>
          Buscar en ClawHub
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.name}
            className="bg-surface-container border border-surface-border rounded-xl p-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-mono-label text-mono-label text-on-surface font-medium">{skill.name}</h3>
              <span className={`w-2 h-2 rounded-full ${skill.status ? 'bg-status-success' : 'bg-surface-container-high'}`} />
            </div>
            <p className="text-body-sm text-on-surface-variant">{skill.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-mono-label text-mono-label text-on-surface-variant">Estado:</span>
              <span className={`text-mono-label text-mono-label ${skill.status ? 'text-status-success' : 'text-on-surface-variant'}`}>
                {skill.status ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}