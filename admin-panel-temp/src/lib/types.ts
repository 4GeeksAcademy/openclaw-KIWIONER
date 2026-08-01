// Tipos compartidos para el Panel Administrativo

export type ConnectionStatus = 'active' | 'inactive' | 'pending' | 'error';

export interface Connection {
  id: string;
  name: string;
  status: ConnectionStatus;
  description?: string;
}

export interface SystemConfig {
  name: string;
  model: string;
  timezone: string;
  language: string;
  telegramBot: string;
  workspace: string;
}

export interface SystemStatus {
  connections: Connection[];
  uptime: number;
  version: string;
  workspaceSize: string;
  skillsCount: number;
  lastActions: Action[];
  config: SystemConfig;
}

export interface Action {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  status: 'success' | 'error' | 'pending';
}

export interface MemoryEntry {
  path: string;
  content: string;
  size: number;
  lastModified: string;
}

export interface MemoryFile {
  name: string;
  path: string;
  size: number;
  lastModified: string;
}

export interface MemoryData {
  content: string;
  files: MemoryFile[];
  size: number;
  path: string;
}

export interface TelegramMessage {
  id: string;
  from: string;
  text: string;
  timestamp: string;
  direction: 'sent' | 'received';
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
}

export interface GoogleDoc {
  id: string;
  title: string;
  modifiedTime: string;
  url: string;
}

export interface TerminalCommand {
  id: string;
  command: string;
  output: string;
  timestamp: string;
  exitCode: number;
}

export interface FileEntry {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  lastModified: string;
}

export interface Skill {
  name: string;
  description: string;
  version?: string;
  enabled: boolean;
}

export interface AgentConfig {
  name: string;
  model: string;
  timezone: string;
  language: string;
  telegramBot: string;
  workspace: string;
}

export type Theme = 'dark' | 'light';

export interface SidebarItem {
  label: string;
  href: string;
  icon: string;
  children?: SidebarItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PageProps {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}