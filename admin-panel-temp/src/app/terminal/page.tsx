'use client';

import { useState } from 'react';
import Card from '@/components/Card';

export default function TerminalPage() {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<{ cmd: string; output: string }[]>([]);

  const handleExecute = () => {
    if (!command.trim()) return;
    // TODO: conectar con API real de ejecución de comandos
    const output = `$ ${command}\nComando ejecutado (simulado). Conecta con la API real para output en vivo.`;
    setHistory((prev) => [...prev, { cmd: command, output }]);
    setCommand('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleExecute();
  };

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Terminal</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">Ejecutar comandos en el servidor</p>
        </div>
        <button
          onClick={() => setHistory([])}
          className="flex items-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
          Limpiar
        </button>
      </div>

      <Card title="Consola" icon="terminal">
        <div className="bg-terminal-bg rounded-xl p-4 mt-2 font-mono-data text-mono-data" style={{ minHeight: '400px' }}>
          <div className="space-y-2 mb-4">
            {history.map((item, i) => (
              <div key={i}>
                <p className="text-status-success">$ {item.cmd}</p>
                <pre className="text-on-surface-variant whitespace-pre-wrap">{item.output}</pre>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-status-success">$</span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe un comando..."
              className="flex-1 bg-transparent border-none outline-none text-on-surface font-mono-data text-mono-data placeholder:text-on-surface-variant"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}