import { NextResponse } from 'next/server';
import { readFile, writeFile, readdir } from 'fs/promises';
import { execSync, exec } from 'child_process';
import { statSync, existsSync } from 'fs';
import { join } from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

const MEMORY_DIR = '/root/.openclaw/workspace/memory';
const MEMORY_FILE = join(MEMORY_DIR, 'MEMORY.md');

function getGitLog(): { hash: string; message: string; date: string; author: string }[] {
  try {
    const gitDir = join('/root/.openclaw/workspace', '.git');
    if (!existsSync(gitDir)) return [];

    const raw = execSync(
      `cd "${MEMORY_DIR}" && git log --follow --oneline --max-count=20 --format="%H|%s|%ct|%an" -- "MEMORY.md" 2>/dev/null`,
      { timeout: 5000, encoding: 'utf-8' }
    );

    return raw.trim().split('\n').filter(Boolean).map((line: string) => {
      const [hash, ...rest] = line.split('|');
      const message = rest.slice(0, -2).join('|');
      const timestamp = rest[rest.length - 2];
      const author = rest[rest.length - 1];
      return {
        hash: hash.substring(0, 7),
        message: message || 'Sin mensaje',
        date: timestamp ? new Date(parseInt(timestamp) * 1000).toISOString() : new Date().toISOString(),
        author: author || 'kiwi-Kai',
      };
    });
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    let content = '';
    try {
      content = await readFile(MEMORY_FILE, 'utf-8');
    } catch {
      content = '# MEMORY.md\n\n*Archivo no encontrado*';
    }

    const files: { name: string; path: string; size: number; lastModified: string }[] = [];
    try {
      const entries = await readdir(MEMORY_DIR, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(MEMORY_DIR, entry.name);
        try {
          const stat = statSync(fullPath);
          files.push({
            name: entry.name,
            path: `/memory/${entry.name}`,
            size: stat.size,
            lastModified: new Date(stat.mtime).toISOString(),
          });
        } catch { /* skip */ }
      }
    } catch { /* dir not found */ }

    const history = getGitLog();

    return NextResponse.json({
      content,
      files,
      history,
      size: content.length,
      path: MEMORY_FILE,
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error al leer memoria' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { content } = await request.json();
    if (typeof content !== 'string') {
      return NextResponse.json({ error: 'Contenido inválido' }, { status: 400 });
    }

    // Guardar el archivo
    await writeFile(MEMORY_FILE, content, 'utf-8');

    // Hacer commit git automático
    try {
      const workspace = '/root/.openclaw/workspace';
      const gitDir = join(workspace, '.git');
      if (existsSync(gitDir)) {
        await execAsync(
          `cd "${workspace}" && git add memory/MEMORY.md && git commit -m "Panel Admin: MEMORY.md actualizado desde la interfaz" --author="kiwi-Kai <admin@kiwi-kai>" 2>/dev/null`,
          { timeout: 5000 }
        );
      }
    } catch {
      // Si git falla (sin cambios, sin config, etc.), no es crítico
    }

    return NextResponse.json({
      success: true,
      content,
      size: content.length,
      path: MEMORY_FILE,
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error al guardar memoria' }, { status: 500 });
  }
}