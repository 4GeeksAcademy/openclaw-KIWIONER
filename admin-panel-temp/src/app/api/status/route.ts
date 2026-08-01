import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import { readdirSync, existsSync } from 'fs';
import { join } from 'path';

const WORKSPACE = '/root/.openclaw/workspace';
const SKILLS_DIRS = [
  '/usr/lib/node_modules/openclaw/skills',
  join(WORKSPACE, 'skills'),
];

function checkProcess(name: string): boolean {
  try {
    execSync(`pgrep -f "${name}"`, { stdio: 'pipe', timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

function getUptime(): number {
  try {
    const raw = execSync('cat /proc/uptime', { timeout: 3000, encoding: 'utf-8' });
    return Math.floor(parseFloat(raw.split(' ')[0]));
  } catch {
    return process.uptime();
  }
}

function getWorkspaceSize(): string {
  try {
    const raw = execSync(`du -sh "${WORKSPACE}" 2>/dev/null | cut -f1`, { timeout: 5000, encoding: 'utf-8' });
    return raw.trim() || 'N/A';
  } catch {
    return 'N/A';
  }
}

function getGitLog() {
  try {
    const gitDir = join(WORKSPACE, '.git');
    if (!existsSync(gitDir)) return [];
    const raw = execSync(
      `cd "${WORKSPACE}" && git log --oneline --max-count=5 --format="%H|%s|%ct" 2>/dev/null`,
      { timeout: 5000, encoding: 'utf-8' }
    );
    return raw.trim().split('\n').filter(Boolean).map((line: string) => {
      const [hash, ...msgParts] = line.split('|');
      return {
        id: hash.substring(0, 7),
        type: 'git' as const,
        description: msgParts.join('|'),
        timestamp: new Date().toISOString().split('T')[0],
        status: 'success' as const,
      };
    });
  } catch {
    return [];
  }
}

function getSkillsCount(): number {
  const names = new Set<string>();
  for (const dir of SKILLS_DIRS) {
    if (!existsSync(dir)) continue;
    try {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() || entry.name.endsWith('.md')) {
          names.add(entry.name.replace(/\.md$/, ''));
        }
      }
    } catch { /* skip */ }
  }
  return names.size;
}

function checkComposio(): boolean {
  try {
    const ps = execSync('ps aux | grep mcporter | grep -v grep', { timeout: 3000, encoding: 'utf-8' });
    return ps.trim().length > 0;
  } catch {
    return false;
  }
}

function checkTelegram(): boolean {
  try {
    const ps = execSync('ps aux | grep telegram | grep -v grep', { timeout: 3000, encoding: 'utf-8' });
    return ps.trim().length > 0;
  } catch {
    return false;
  }
}

export async function GET() {
  const composioActive = checkComposio();
  const telegramActive = checkTelegram();
  const tailscaleActive = checkProcess('tailscaled');
  const caddyActive = checkProcess('caddy');

  const status = {
    connections: [
      { id: '1', name: 'Telegram Bot', status: (telegramActive ? 'active' : 'inactive') as 'active' | 'inactive', description: '@kiwionerdev_bot' },
      { id: '2', name: 'Composio (MCP)', status: (composioActive ? 'active' : 'inactive') as 'active' | 'inactive', description: 'Google Docs + Calendar' },
      { id: '3', name: 'Tailscale', status: (tailscaleActive ? 'active' : 'inactive') as 'active' | 'inactive', description: 'Red segura' },
      { id: '4', name: 'Caddy (HTTPS)', status: (caddyActive ? 'active' : 'inactive') as 'active' | 'inactive', description: 'Proxy reverso' },
      { id: '5', name: 'Servidor Web', status: 'active' as 'active', description: 'Panel Admin :3000' },
    ],
    uptime: getUptime(),
    version: process.env.OPENCLAW_VERSION || '2026.7.1-2',
    workspaceSize: getWorkspaceSize(),
    skillsCount: getSkillsCount(),
    lastActions: getGitLog(),
    config: {
      name: 'kiwi-Kai',
      model: process.env.OPENCLAW_MODEL || 'deepseek/deepseek-v4-flash',
      timezone: 'Europe/Madrid',
      language: 'español',
      telegramBot: '@kiwionerdev_bot',
      workspace: WORKSPACE,
    },
  };

  return NextResponse.json(status);
}