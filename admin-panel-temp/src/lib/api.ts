// Cliente API para el Panel Administrativo
import type { ApiResponse, SystemStatus, MemoryData, TelegramMessage, CalendarEvent, GoogleDoc, TerminalCommand, FileEntry, Skill, AgentConfig } from './types';

const BASE_URL = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || `Error ${res.status}` };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Error de conexión' };
  }
}

export const api = {
  // Estado del sistema
  getStatus: () => request<SystemStatus>('/status'),

  // Memoria
  getMemory: () => request<MemoryData>('/memoria'),
  updateMemory: (content: string) => request<MemoryData>('/memoria', { method: 'PUT', body: JSON.stringify({ content }) }),

  // Telegram
  getTelegramHistory: () => request<TelegramMessage[]>('/telegram'),
  sendTelegramMessage: (text: string) => request<TelegramMessage>('/telegram', { method: 'POST', body: JSON.stringify({ text }) }),

  // Google Calendar
  getCalendarEvents: () => request<CalendarEvent[]>('/calendar'),
  createCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => request<CalendarEvent>('/calendar', { method: 'POST', body: JSON.stringify(event) }),

  // Google Docs
  getGoogleDocs: () => request<GoogleDoc[]>('/docs'),
  createGoogleDoc: (title: string, content?: string) => request<GoogleDoc>('/docs', { method: 'POST', body: JSON.stringify({ title, content }) }),

  // Terminal
  executeCommand: (command: string) => request<TerminalCommand>('/terminal', { method: 'POST', body: JSON.stringify({ command }) }),

  // Archivos
  getFiles: (path?: string) => request<FileEntry[]>(`/files${path ? `?path=${encodeURIComponent(path)}` : ''}`),

  // Skills
  getSkills: () => request<Skill[]>('/skills'),
  toggleSkill: (name: string, enabled: boolean) => request<Skill>('/skills', { method: 'PATCH', body: JSON.stringify({ name, enabled }) }),

  // Configuración
  getConfig: () => request<AgentConfig>('/status'),
};