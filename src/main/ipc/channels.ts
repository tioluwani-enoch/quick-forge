export type IPCChannels = {
  'action:execute': (params: { id: string }) => Promise<{ success: boolean; result?: unknown; error?: string }>;
  'config:load': () => Promise<ActionsConfig>;
  'settings:get': () => Promise<AppSettings>;
  'settings:set': (settings: Partial<AppSettings>) => Promise<void>;
  'window:minimize': () => void;
  'window:maximize': () => void;
  'window:close': () => void;
};

export interface Action {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  enabled: boolean;
  config: CommandConfig | AppConfig | HostsConfig | ScriptConfig;
}

export interface CommandConfig {
  command: string;
  shell?: 'powershell' | 'cmd' | 'bash';
  workingDirectory?: string;
  runAsAdmin?: boolean;
  timeout?: number;
}

export interface AppConfig {
  path: string;
  candidates?: string[];
  arguments?: string[];
  runAsAdmin?: boolean;
  workingDirectory?: string;
  waitForExit?: boolean;
}

export interface HostsConfig {
  operation: 'add' | 'remove';
  entries: HostsEntry[];
  backup?: boolean;
}

export interface HostsEntry {
  ip?: string;
  hostname: string;
  comment?: string;
}

export interface ScriptConfig {
  script: string;
  interpreter: 'powershell' | 'cmd' | 'bash';
  timeout?: number;
}

export interface ActionsConfig {
  version: string;
  actions: Action[];
}

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  minimizeToTray: boolean;
  startMinimized: boolean;
  alwaysOnTop: boolean;
  showNotifications: boolean;
  showTray: boolean;
  gridColumns: number;
}
